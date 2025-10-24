class AddAddressIdToRentalApplications < ActiveRecord::Migration[8.0]
  def change
    add_reference :rental_applications, :address, null: true, foreign_key: true
  end
end
