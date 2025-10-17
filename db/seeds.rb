# This file should ensure the existence of records required to run the application in every environment (production,
# development, test). The code here should be idempotent so that it can be executed at any point in every environment.
# The data can then be loaded with the bin/rails db:seed command (or created alongside the database with db:setup).

# Clear existing data in development
if Rails.env.development?
  puts "Clearing existing rental applications..."
  RentalApplication.destroy_all
end

# Create sample rental applications for testing
puts "Creating sample rental applications..."

sample_names = [
  "John Smith", "Jane Doe", "Michael Johnson", "Emily Brown", "David Wilson",
  "Sarah Davis", "Robert Martinez", "Jennifer Garcia", "William Rodriguez", "Lisa Anderson",
  "James Taylor", "Mary Thomas", "Christopher Jackson", "Patricia White", "Daniel Harris",
  "Barbara Martin", "Matthew Thompson", "Linda Moore", "Joseph Lee", "Elizabeth Walker",
  "Charles Hall", "Susan Allen", "Thomas Young", "Jessica King", "Richard Wright",
  "Karen Lopez", "Mark Hill", "Nancy Scott", "Donald Green", "Betty Adams",
  "Steven Baker", "Sandra Nelson", "Paul Carter", "Ashley Mitchell", "Kevin Roberts",
  "Kimberly Turner", "Brian Phillips", "Donna Campbell", "George Parker", "Carol Evans",
  "Edward Edwards", "Michelle Collins", "Ronald Stewart", "Dorothy Sanchez", "Anthony Morris",
  "Margaret Rogers", "Jason Reed", "Lisa Cook", "Joshua Bailey", "Deborah Rivera"
]

move_in_dates = []
50.times do |i|
  move_in_dates << (Date.today + (i * 7 + rand(30)).days)
end

phone_formats = ['(555) 123-4567', '555-123-4567', '+1 555 123 4567', '555.123.4567']

50.times do |i|
  RentalApplication.create!(
    name: sample_names[i],
    email: "#{sample_names[i].downcase.gsub(' ', '.')}@example.com",
    move_in_date: move_in_dates[i],
    application_type: i.even? ? 'house' : 'roommate',
    number_of_tenants: rand(1..6),
    phone_number: phone_formats.sample.gsub('123', rand(100..999).to_s).gsub('4567', rand(1000..9999).to_s),
    created_at: Time.current - rand(1..60).days
  )
end

puts "Created #{RentalApplication.count} rental applications!"
puts "Visit http://localhost:3000/rental_applications to view them."
