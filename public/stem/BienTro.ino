// Arduino Uno: 10k potentiometer wiper to A0, ends to 5V and GND
void setup() {
  Serial.begin(9600);
}

void loop() {
  int value = analogRead(A0);
  Serial.println(value);
  delay(100);
}
