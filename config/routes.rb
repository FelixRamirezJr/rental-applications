Rails.application.routes.draw do
  # Rental applications routes
  root "rental_applications#new"
  
  resources :rental_applications, only: [:index, :create, :destroy] do
    collection do
      post :access
      get 'new/:application_type', action: :new, as: :new_typed, constraints: { application_type: /roommate|house/ }
    end
  end
  
  # Default new route (defaults to house)
  get 'rental_applications/new', to: 'rental_applications#new', as: :new_rental_application

  # Address routes
  resources :addresses, only: [:index, :show, :create, :new, :destroy]

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check

  # Render dynamic PWA files from app/views/pwa/* (remember to link manifest in application.html.erb)
  # get "manifest" => "rails/pwa#manifest", as: :pwa_manifest
  # get "service-worker" => "rails/pwa#service_worker", as: :pwa_service_worker
end
