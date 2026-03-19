# Build stage
FROM gradle:8.5-jdk17 AS builder

WORKDIR /app

# Gradle 프로젝트 복사
COPY ./backend ./backend 

# gradlew 실행 권한 부여
RUN chmod +x ./backend/gradlew

# 빌드 실행 (test 생략)
WORKDIR /app/backend
RUN ./gradlew clean build -x test

# Runtime stage
FROM eclipse-temurin:17-jdk
WORKDIR /app

COPY --from=builder /app/backend/build/libs/*.jar app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
