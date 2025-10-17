class RentalApplicationMailer < ApplicationMailer
  default from: "noreply@rentalapplications.com"

  def new_application(rental_application)
    @rental_application = rental_application

    mail(
      to: "frj.investments@gmail.com",
      subject: "New Rental Application from #{@rental_application.name}"
    )
  end
end
