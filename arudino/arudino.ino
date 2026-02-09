#include <SoftwareSerial.h>

SoftwareSerial espSerial(8, 9);   // TX, RX (to ESP8266)
SoftwareSerial npkSerial(2, 3);   // RX, TX (from NPK)

int moisturePin = A0;

void setup() {
  Serial.begin(9600);
  espSerial.begin(9600);
  npkSerial.begin(9600);
}

void loop() {

  /* 🌧️ SOIL MOISTURE */
  int raw = analogRead(moisturePin);
  int moisture = map(raw, 1023, 0, 0, 100);

  /* 🧪 NPK (example values – replace with real parsing if Modbus) */
  int N = 55;
  int P = 30;
  int K = 35;

  /* 📤 SEND TO ESP8266 */
  espSerial.print("N:");
  espSerial.print(N);
  espSerial.print(",P:");
  espSerial.print(P);
  espSerial.print(",K:");
  espSerial.print(K);
  espSerial.print(",M:");
  espSerial.println(moisture);

  Serial.println("Data sent to ESP8266");

  delay(5000);
}
