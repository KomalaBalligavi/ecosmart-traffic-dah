name := "ecosmart-traffic"
version := "1.0"
scalaVersion := "2.13.17"

Compile / mainClass := Some("EcoSmartTrafficApp")

libraryDependencies ++= Seq(
  "org.apache.spark" %% "spark-core" % "4.1.1",
  "org.apache.spark" %% "spark-sql" % "4.1.1"
)