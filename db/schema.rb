# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.0].define(version: 2025_10_24_034837) do
  create_table "addresses", force: :cascade do |t|
    t.string "street_address", null: false
    t.string "unit_number"
    t.string "city", null: false
    t.string "state", null: false
    t.string "zip_code", null: false
    t.string "country", default: "USA", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  create_table "rental_applications", force: :cascade do |t|
    t.string "name", null: false
    t.string "email", null: false
    t.date "move_in_date", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "application_type", default: "house", null: false
    t.integer "number_of_tenants", default: 1, null: false
    t.string "phone_number", default: "", null: false
    t.text "lease_duration"
    t.integer "address_id"
    t.index ["address_id"], name: "index_rental_applications_on_address_id"
    t.index ["application_type"], name: "index_rental_applications_on_application_type"
    t.index ["email"], name: "index_rental_applications_on_email"
  end

  add_foreign_key "rental_applications", "addresses"
end
