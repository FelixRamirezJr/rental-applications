class RentalApplication < ApplicationRecord
  VALID_TYPES = %w[roommate house].freeze

  belongs_to :address

  validates :name, presence: true
  validates :email, presence: true, format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :move_in_date, presence: true
  validates :application_type, presence: true, inclusion: { in: VALID_TYPES, message: "must be either 'roommate' or 'house'" }
  validates :number_of_tenants, presence: true, numericality: { only_integer: true, greater_than: 0, less_than_or_equal_to: 20 }
  validates :phone_number, presence: true, format: { with: /\A[\d\s\-\+\(\)]+\z/, message: "must be a valid phone number" }
  validates :lease_duration, presence: true
  validates :address, presence: true
end
