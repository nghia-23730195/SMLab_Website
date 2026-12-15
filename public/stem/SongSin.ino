// ESP32 | Dữ liệu mô phỏng, mở Serial Plotter ở 115200 baud
#include <math.h>
void setup() {
  Serial.begin(115200);
}
void loop() {
  float t = (millis() % 2000UL) / 2000.0f;
  Serial.println(sinf(2.0f * PI * t), 4);
  delay(20);
}
