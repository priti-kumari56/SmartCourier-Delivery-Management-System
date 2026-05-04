@echo off
set services=admin-service api-gateway auth-service config-server delivery-service eureka-server notification-service tracking-service

echo --- BUILDING ALL SERVICES ---
for %%s in (%services%) do (
    echo Building %%s...
    cd %%s
    call mvnw.cmd clean package -DskipTests
    if %errorlevel% neq 0 (
        echo Failed to build %%s
        cd ..
        exit /b %errorlevel%
    )
    cd ..
)

echo --- STARTING DOCKER CONTAINERS ---
docker-compose up -d --build
`