import org.apache.spark.sql.SparkSession

object EcoSmartTrafficApp {
  def main(args: Array[String]): Unit = {
    val spark = SparkSession.builder()
      .appName("EcoSmart Traffic")
      .master("local[*]")
      .getOrCreate()

    println("\n" + "="*50)
    println("🌍 ECOSMART TRAFFIC ANALYTICS")
    println("="*50)

    // Read traffic data
    val traffic = spark.read
      .option("header", "true")
      .csv("data/traffic_data.csv")

    // Read pollution data
    val pollution = spark.read
      .option("header", "true")
      .csv("data/pollution_readings.csv")

    println("\n✅ TRAFFIC DATA LOADED:")
    traffic.show(3)

    println("\n✅ POLLUTION DATA LOADED:")
    pollution.show(3)

    println("\n" + "="*50)
    println("✅ SPARK IS WORKING!")
    println("="*50)

    spark.stop()
  }
}