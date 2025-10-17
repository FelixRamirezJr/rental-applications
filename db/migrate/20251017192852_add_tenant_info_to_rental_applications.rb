class AddTenantInfoToRentalApplications < ActiveRecord::Migration[8.0]
  def change
    add_column :rental_applications, :number_of_tenants, :integer, null: false, default: 1
    add_column :rental_applications, :phone_number, :string, null: false, default: ''
  end
end
