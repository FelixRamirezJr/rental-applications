class RentalApplicationsController < ApplicationController
  skip_before_action :verify_authenticity_token, only: [:create, :access, :destroy]

  def new
    # Form page that renders the React form app
    @application_type = params[:application_type] || 'house'
    @address_id = params[:address_id]
    
    # Validate the type
    unless RentalApplication::VALID_TYPES.include?(@application_type)
      @application_type = 'house'
    end
    
    # Validate address_id if provided
    if @address_id.present?
      @address = Address.find_by(id: @address_id)
      @address_id = nil unless @address
    end
  end

  def access
    entry_code = ENV['ENTRY_CODE']
    
    respond_to do |format|
      format.json do
        if params[:code] == entry_code
          session[:access_code] = entry_code
          render json: { success: true, authorized: true, message: "Access granted" }
        else
          render json: { success: false, authorized: false, message: "Invalid entry code" }, status: :unauthorized
        end
      end
      
      format.html do
        if params[:code] == entry_code
          session[:access_code] = entry_code
          redirect_to rental_applications_path
        else
          redirect_to rental_applications_path, alert: "Invalid entry code"
        end
      end
    end
  end

  def authorized?
    session[:access_code] == ENV['ENTRY_CODE']
  end

  def index
    # Check if this is an API request for JSON data
    if request.format.json?
      # Check authorization for API requests
      unless authorized?
        render json: { error: "Unauthorized", authorized: false }, status: :unauthorized
        return
      end

      page = params[:page] || 1
      @pagy, @rental_applications = pagy(
        RentalApplication.order(created_at: :desc),
        items: 20,
        page: page
      )

      render json: {
        applications: @rental_applications.as_json(
          only: [:id, :name, :email, :move_in_date, :application_type, :number_of_tenants, :phone_number, :lease_duration, :created_at],
          include: {
            address: {
              only: [:id, :street_address, :unit_number, :city, :state, :zip_code, :country]
            }
          }
        ),
        pagination: {
          page: @pagy.page,
          items: @pagy.limit,
          count: @pagy.count,
          pages: @pagy.pages,
          from: @pagy.from,
          to: @pagy.to,
          prev: @pagy.prev,
          next: @pagy.next
        },
        authorized: true
      }
    else
      # HTML request - renders the React list app
    end
  end

  def create
    @rental_application = RentalApplication.new(rental_application_params)

    if @rental_application.save
      # Send email notification
      RentalApplicationMailer.new_application(@rental_application).deliver_now

      render json: { 
        success: true, 
        message: "Application submitted successfully!",
        data: @rental_application 
      }, status: :created
    else
      render json: { 
        success: false, 
        errors: @rental_application.errors.full_messages 
      }, status: :unprocessable_entity
    end
  end

  def destroy
    @rental_application = RentalApplication.find(params[:id])
    
    if @rental_application.destroy
      render json: { 
        success: true, 
        message: "Application deleted successfully" 
      }
    else
      render json: { 
        success: false, 
        message: "Failed to delete application" 
      }, status: :unprocessable_entity
    end
  end

  private

  def rental_application_params
    params.require(:rental_application).permit(:name, :email, :move_in_date, :application_type, :number_of_tenants, :phone_number, :lease_duration, :address_id)
  end
end
