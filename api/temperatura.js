#include <OneWire.h>
#include <DallasTemperature.h>

#define ONE_WIRE_BUS  2
#define LED_PIN       8
#define BUZZER_PIN    10

#define TEMP_MIN  2.0
#define TEMP_MAX  8.0

OneWire oneWire(ONE_WIRE_BUS);
DallasTemperature sensors(&oneWire);

unsigned long ultimaLectura = 0;
const unsigned long INTERVALO = 5000;

void setup() {
  Serial.begin(9600);
  pinMode(LED_PIN,    OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  sensors.begin();
  sensors.setResolution(12);
  Serial.println("Monitor iniciado");
}

void loop() {
  if (millis() - ultimaLectura < INTERVALO) return;
  ultimaLectura = millis();

  sensors.requestTemperatures();
  float temp = sensors.getTempCByIndex(0);

  // Sensor desconectado
  if (temp == DEVICE_DISCONNECTED_C || temp == -127.0) {
    Serial.println("ERROR: sensor desconectado");
    // Pitido rápido triple para indicar fallo
    for (int i = 0; i < 3; i++) {
      tone(BUZZER_PIN, 2000, 100);
      digitalWrite(LED_PIN, HIGH);
      delay(150);
      digitalWrite(LED_PIN, LOW);
      delay(150);
    }
    return;
  }

  Serial.print("Temp: ");
  Serial.print(temp, 2);
  Serial.print(" C  →  ");

  if (temp < TEMP_MIN) {
    Serial.println("BAJA");
    alertaBaja();
  } else if (temp > TEMP_MAX) {
    Serial.println("ALTA");
    alertaAlta();
  } else {
    Serial.println("OK");
    todoOk();
  }
}

// Temperatura OK: LED encendido fijo, sin sonido
void todoOk() {
  noTone(BUZZER_PIN);
  digitalWrite(LED_PIN, HIGH);
}

// Temperatura baja: 1 pitido corto + LED parpadea lento
void alertaBaja() {
  tone(BUZZER_PIN, 1000, 300);
  digitalWrite(LED_PIN, HIGH);
  delay(300);
  digitalWrite(LED_PIN, LOW);
}

// Temperatura alta: pitido continuo largo + LED parpadea rápido
void alertaAlta() {
  tone(BUZZER_PIN, 1500, 800);
  for (int i = 0; i < 4; i++) {
    digitalWrite(LED_PIN, HIGH);
    delay(100);
    digitalWrite(LED_PIN, LOW);
    delay(100);
  }
}