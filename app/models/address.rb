class Address < ApplicationRecord
  has_many :rental_applications, dependent: :restrict_with_error

  validates :street_address, presence: true
  validates :city, presence: true
  validates :state, presence: true
  validates :zip_code, presence: true, format: { with: /\A\d{5}(-\d{4})?\z/, message: "must be a valid ZIP code (e.g., 12345 or 12345-6789)" }
  validates :country, presence: true

  def full_address
    address_parts = [street_address]
    address_parts << unit_number if unit_number.present?
    address_parts << "#{city}, #{state} #{zip_code}"
    address_parts.join(", ")
  end
end
