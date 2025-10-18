class AddLeaseDurationToRentalApplications < ActiveRecord::Migration[8.0]
  def change
    add_column :rental_applications, :lease_duration, :text
  end
end
