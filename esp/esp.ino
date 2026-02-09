#include <ESP8266WiFi.h>
#include <Firebase_ESP_Client.h>

/* 1️⃣ WiFi credentials */
#define WIFI_SSID "Prasanna"
#define WIFI_PASSWORD "12345678"

/* 2️⃣ Firebase project credentials */
#define API_KEY "AIzaSyCd-B6nIMkiyxh6wCemdv86IM46RGtLkfg"
#define DATABASE_URL "https://npkpcl-1f33b-default-rtdb.firebaseio.com/"

/* 3️⃣ Firebase objects */
FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;

void setup() {
  Serial.begin(9600);

  /* 🔌 Connect to WiFi */
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(".");
    delay(500);
  }
  Serial.println("\nWiFi connected");

  /* 🔥 Firebase configuration */
  config.api_key = API_KEY;
  config.database_url = DATABASE_URL;

  /* 🔓 Anonymous sign-in (NO DATABASE SECRET NEEDED) */
  Firebase.signUp(&config, &auth, "", "");

  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);
}

void loop() {

  if (Serial.available()) {

    String data = Serial.readStringUntil('\n');
    // Example data: N:55,P:30,K:35,M:72

    int N = getValue(data, 'N');
    int P = getValue(data, 'P');
    int K = getValue(data, 'K');
    int M = getValue(data, 'M');

    String uid = "7RUhZorjxFT4mkqaMtMteETSU9Q2";

    Firebase.RTDB.setInt(&fbdo, "/users/" + uid + "/current/N", N);
    Firebase.RTDB.setInt(&fbdo, "/users/" + uid + "/current/P", P);
    Firebase.RTDB.setInt(&fbdo, "/users/" + uid + "/current/K", K);
    Firebase.RTDB.setInt(&fbdo, "/users/" + uid + "/current/Moisture", M);
  }
}

/* 🔧 Extract value from string */
int getValue(String data, char key) {
  int index = data.indexOf(key);
  if (index == -1) return 0;
  int start = data.indexOf(':', index) + 1;
  int end = data.indexOf(',', start);
  if (end == -1) end = data.length();
  return data.substring(start, end).toInt();
}
