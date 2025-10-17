class AddTypeToRentalApplications < ActiveRecord::Migration[8.0]
  def change
    add_column :rental_applications, :application_type, :string, null: false, default: 'house'
    add_index :rental_applications, :application_type
  end
end
