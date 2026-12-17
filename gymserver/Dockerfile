ARG IMAGE_REGISTRY=docker.io/library
FROM ${IMAGE_REGISTRY}/eclipse-temurin:23-jdk AS build
WORKDIR /build
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN sh ./mvnw --batch-mode --no-transfer-progress dependency:go-offline
COPY src/ src/
RUN sh ./mvnw --batch-mode --no-transfer-progress -DskipTests package

FROM ${IMAGE_REGISTRY}/eclipse-temurin:23-jre AS runtime
# A mirror can change while its package indexes are being downloaded. Fetch
# indexes by hash and retry with fresh lists; never ignore integrity errors.
RUN set -eu; \
    for attempt in 1 2 3; do \
        rm -rf /var/lib/apt/lists/*; \
        if apt-get -o Acquire::Retries=3 -o Acquire::By-Hash=force -o APT::Update::Error-Mode=any update \
            && apt-get -o Acquire::Retries=3 install -y --no-install-recommends curl; then \
            break; \
        fi; \
        if [ "$attempt" -eq 3 ]; then \
            echo "Runtime dependency installation failed after 3 attempts." >&2; \
            exit 1; \
        fi; \
        echo "Package mirror unavailable or inconsistent; retrying with fresh indexes (attempt $((attempt + 1))/3)." >&2; \
        sleep "$((attempt * 10))"; \
    done; \
    rm -rf /var/lib/apt/lists/*; \
    groupadd --system gym; \
    useradd --system --gid gym gym
WORKDIR /app
RUN mkdir -p uploads/profile-pictures && chown -R gym:gym /app
COPY --from=build --chown=gym:gym /build/target/gymserver-0.0.1-SNAPSHOT.jar app.jar
USER gym
EXPOSE 9090
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
