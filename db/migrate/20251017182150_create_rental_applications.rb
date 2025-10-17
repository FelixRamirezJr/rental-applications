class CreateRentalApplications < ActiveRecord::Migration[8.0]
  def change
    create_table :rental_applications do |t|
      t.string :name, null: false
      t.string :email, null: false
      t.date :move_in_date, null: false

      t.timestamps
    end

    add_index :rental_applications, :email
  end
end
