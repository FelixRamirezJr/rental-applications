class RentalApplicationMailer < ApplicationMailer
  default from: "app@frjrentals.com"

  def new_application(rental_application)
    @rental_application = rental_application

    mail(
      to: "felix.ramirezjr@gmail.com",
      subject: "New Rental Application from #{@rental_application.name}"
    )
  end
end
