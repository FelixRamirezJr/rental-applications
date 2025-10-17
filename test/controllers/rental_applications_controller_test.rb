require "test_helper"

class RentalApplicationsControllerTest < ActionDispatch::IntegrationTest
  test "should get index" do
    get rental_applications_index_url
    assert_response :success
  end

  test "should get create" do
    get rental_applications_create_url
    assert_response :success
  end
end
