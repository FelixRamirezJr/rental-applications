# Pagy initializer file
# Customize only what you really need but notice that the more you
# write in this file the less you enjoy auto-upgrades.

# Pagy::DEFAULT[:items] = 20  # items per page
# Pagy::DEFAULT[:size]  = [1,4,4,1]  # nav bar size

require "pagy/extras/overflow"
Pagy::DEFAULT[:overflow] = :last_page

