// Arduino Uno | LED tích hợp, không cần lắp mạch ngoài
const unsigned long halfPeriod = 500;
unsigned long previous = 0;
bool lit = false;

void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  unsigned long now = millis();
  if (now - previous >= halfPeriod) {
    previous = now;
    lit = !lit;
    digitalWrite(LED_BUILTIN, lit ? HIGH : LOW);
  }
}
