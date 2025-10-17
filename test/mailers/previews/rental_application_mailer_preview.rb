# Preview all emails at http://localhost:3000/rails/mailers/rental_application_mailer
class RentalApplicationMailerPreview < ActionMailer::Preview
  # Preview this email at http://localhost:3000/rails/mailers/rental_application_mailer/new_application
  def new_application
    RentalApplicationMailer.new_application
  end
end
