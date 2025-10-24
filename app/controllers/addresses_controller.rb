class AddressesController < ApplicationController
  skip_before_action :verify_authenticity_token, only: [:create, :destroy]

  def authorized?
    session[:access_code] == ENV['ENTRY_CODE']
  end

  def new
    # Form page that renders the React form app
  end

  def index
    @addresses = Address.all.order(created_at: :desc)
    
    respond_to do |format|
      format.json do
        unless authorized?
          render json: { error: "Unauthorized", authorized: false }, status: :unauthorized
          return
        end
        
        render json: @addresses.as_json(only: [:id, :street_address, :unit_number, :city, :state, :zip_code, :country, :created_at, :updated_at])
      end
      format.html
    end
  end

  def show
    @address = Address.find(params[:id])
    
    respond_to do |format|
      format.json do
        render json: @address.as_json(only: [:id, :street_address, :unit_number, :city, :state, :zip_code, :country])
      end
      format.html
    end
  rescue ActiveRecord::RecordNotFound
    respond_to do |format|
      format.json { render json: { error: "Address not found" }, status: :not_found }
      format.html { redirect_to addresses_path, alert: "Address not found" }
    end
  end

  def create
    @address = Address.new(address_params)
    
    if @address.save
      respond_to do |format|
        format.json do
          render json: {
            success: true,
            message: "Address created successfully",
            data: @address.as_json(only: [:id, :street_address, :unit_number, :city, :state, :zip_code, :country])
          }, status: :created
        end
        format.html { redirect_to addresses_path, notice: "Address created successfully" }
      end
    else
      respond_to do |format|
        format.json do
          render json: {
            success: false,
            errors: @address.errors.full_messages
          }, status: :unprocessable_entity
        end
        format.html { render :new, status: :unprocessable_entity }
      end
    end
  end

  def destroy
    @address = Address.find(params[:id])
    
    # Check if address has associated rental applications
    if @address.rental_applications.any?
      count = @address.rental_applications.count
      message = "Cannot delete address. It has #{count} rental application(s) associated with it."
      
      respond_to do |format|
        format.json { render json: { success: false, message: message }, status: :unprocessable_entity }
        format.html { redirect_to addresses_path, alert: message }
      end
    elsif @address.destroy
      respond_to do |format|
        format.json { render json: { success: true, message: "Address deleted successfully" } }
        format.html { redirect_to addresses_path, notice: "Address deleted successfully" }
      end
    else
      respond_to do |format|
        format.json { render json: { success: false, message: "Failed to delete address" }, status: :unprocessable_entity }
        format.html { redirect_to addresses_path, alert: "Failed to delete address" }
      end
    end
  rescue ActiveRecord::RecordNotFound
    respond_to do |format|
      format.json { render json: { success: false, message: "Address not found" }, status: :not_found }
      format.html { redirect_to addresses_path, alert: "Address not found" }
    end
  end

  private

  def address_params
    params.require(:address).permit(:street_address, :unit_number, :city, :state, :zip_code, :country)
  end
end
