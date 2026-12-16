ARG IMAGE_REGISTRY=docker.io/library
FROM ${IMAGE_REGISTRY}/eclipse-temurin:23-jdk AS build
WORKDIR /build
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN sh ./mvnw --batch-mode --no-transfer-progress dependency:go-offline
COPY src/ src/
RUN sh ./mvnw --batch-mode --no-transfer-progress -DskipTests package

FROM ${IMAGE_REGISTRY}/eclipse-temurin:23-jre
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --system gym \
    && useradd --system --gid gym gym
WORKDIR /app
RUN mkdir -p uploads/profile-pictures && chown -R gym:gym /app
COPY --from=build --chown=gym:gym /build/target/gymserver-0.0.1-SNAPSHOT.jar app.jar
USER gym
EXPOSE 9090
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
