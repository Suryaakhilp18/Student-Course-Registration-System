FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -B -q dependency:copy-dependencies -DoutputDirectory=/app/lib
COPY Portal.java .
RUN javac -encoding UTF-8 -cp 'lib/*' Portal.java

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/lib/ lib/
COPY --from=build /app/Portal.class .
COPY catalog.json schema.sql ./
COPY web/ web/
ENV PORTAL_HOSTED=1 PORT=80
EXPOSE 80
CMD ["java","-cp",".:lib/*","Portal"]
