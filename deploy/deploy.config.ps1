# Copy to deploy.config.ps1 and edit if paths differ

$SSH_HOST = "194.164.151.199"
$SSH_USER = "root"
$SSH_PORT = 22

# Local project folders (Windows paths)
$LOCAL_BACKEND = "C:\Users\krish\Desktop\kalyan\Kalyan Backend\htdocs\api.kalyanbackend.in"
$LOCAL_ADMIN   = "C:\Users\krish\Desktop\kalyan\adminkalyan\htdocs\api.adminkalyan.in"

# Server paths (from PM2 / CloudPanel)
$REMOTE_API_DIR   = "/home/adexpert-kalyanapi/htdocs/kalyanapi.adexpert.online/api.kalyanbackend.in/api.kalyanbackend.in"
$REMOTE_ADMIN_DIR = "/home/adexpert-app/htdocs/app.adexpert.online/app"

# PM2 process names
$PM2_API   = "kalyanapi-adexpert"
$PM2_ADMIN = "adexpert-app"
