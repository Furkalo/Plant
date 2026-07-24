# Система генерування рекомендацій для виявлених хвороб рослин

## Огляд архітектури

Система складається з кількох ключових компонентів, які спільно генерують персоналізовані рекомендації для кожної виявленої хвороби:

```
Загальний потік:
Користувач → Завантажує зображення → API /predict
→ model_service.predict() → ConfigManager → Повертає рекомендації
```

---

## 1. **Точка входу: API маршрут `/predict`**

**Файл:** [backend/app/routers/predict.py](backend/app/routers/predict.py)

```python
@router.post("/predict", response_model=PredictionResponse)
async def predict_disease(image: UploadFile = File(...)):
    # Валідація зображення
    validate_image_file(image)

    # Читання байтів зображення
    image_bytes = await image.read()

    # Виклик сервісу моделі для передбачення
    result = model_service.predict(image_bytes)

    return PredictionResponse(**result)
```

**Валідація включає:**

- Перевірка розміру файлу (max_image_size_bytes)
- Перевірка типу контенту (jpeg, jpg, png, webp)
- Перевірка на порожнсь файлу

---

## 2. **Основна логіка передбачення: ModelService**

**Файл:** [backend/app/model_service.py](backend/app/model_service.py)

### Процес передбачення:

```python
def predict(self, image_bytes: bytes) -> Dict[str, Any]:
    # Крок 1: Завантажити зображення
    image = Image.open(io.BytesIO(image_bytes))

    # Крок 2: Предпроцесинг (масштабування, нормалізація)
    processed_image = self.adapter.preprocess_image(image)

    # Крок 3: Передбачення з моделі
    predictions = self.adapter.predict(processed_image)

    # Крок 4: Постпроцесинг (отримання топ-5 результатів)
    results = self.adapter.postprocess_predictions(predictions, top_k=5)

    # Крок 5: Побудова детальних передбачень
    detailed_predictions = []
    for label, confidence in results:
        disease_class = self.config.get_class_by_id(label)

        # Отримання інформації про серйозність
        severity_info = self.config.get_severity_for_class(label)

        # Створення результату передбачення
        prediction_result = PredictionResult(
            label=label,
            confidence=confidence,
            class_name=disease_class.name,      # назва хвороби
            plant=disease_class.plant,           # вид рослини
            disease=disease_class.disease,       # тип хвороби
            severity=disease_class.severity,     # рівень серйозності
            treatment=TreatmentInfo(
                chemical=disease_class.treatment.chemical,
                cultural=disease_class.treatment.cultural,
                preventive=disease_class.treatment.preventive
            ),
            symptoms=disease_class.symptoms,
            causes=disease_class.causes,
            urgency=disease_class.urgency,
            economic_impact=disease_class.economic_impact
        )
        detailed_predictions.append(prediction_result)

    # Крок 6: Обробка невизначених передбачень
    if max_confidence < uncertainty_threshold (0.15):
        uncertain_result = PredictionResult(
            class_name="Uncertain Diagnosis",
            treatment=TreatmentInfo(
                chemical="Consult agricultural expert for proper diagnosis",
                cultural="Ensure proper plant care and monitor for changes",
                preventive="Consider professional plant pathology services"
            ),
            symptoms=["Image quality or plant condition not clear enough"],
            causes="Insufficient visual information for accurate classification",
            urgency="Recommend professional consultation within 1-2 weeks"
        )
        detailed_predictions.insert(0, uncertain_result)

    return {
        "predictions": [pred.dict() for pred in detailed_predictions],
        "top_prediction": top_prediction.dict(),
        "confidence_level": confidence_level,
        "model_info": {...},
        "inference_ms": inference_ms,
        "timestamp": datetime.utcnow().isoformat(),
        "uncertainty_detected": max_confidence < uncertainty_threshold,
        "max_confidence": float(max_confidence)
    }
```

---

## 3. **Конфігураційна база знань: disease_config.json**

**Файл:** [backend/app/disease_config.json](backend/app/disease_config.json)

Це основна база знань, яка містить усі рекомендації. Приклад структури:

```json
{
  "model": {
    "name": "Модель виявлення хвороб рослин V2",
    "version": "2.0.0",
    "description": "Передова система виявлення хвороб рослин",
    "framework": "tensorflow",
    "input_shape": [224, 224, 3],
    "supported_formats": ["jpeg", "jpg", "png", "bmp"]
  },
  "classes": [
    {
      "id": "Pepper__bell___Bacterial_spot",
      "name": "Бактеріальна плямистість", // назва на українській
      "plant": "Перець", // вид рослини
      "disease": "Бактеріальна плямистість", // тип хвороби
      "severity": "moderate", // рівень серйозності
      "symptoms": [
        // симптоми хвороби
        "Симптоми хвороби на перці",
        "Зниження життєздатності рослини",
        "Потенційна втрата врожаю"
      ],
      "causes": "Шкідливий патоген, що впливає на перець", // причини
      "treatment": {
        // РЕКОМЕНДАЦІЇ ЛІКУВАННЯ
        "chemical": "Проконсультуватися з місцевою службою розповсюдження для придатної обробки",
        "cultural": "Видалити заражений матеріал, покращити умови вирощування",
        "preventive": "Використовувати насіння без патогенів, практикувати хорошу санітарію"
      },
      "urgency": "Середня - лікувати протягом 1-2 тижнів", // термінність
      "economic_impact": "Може зменшити врожайність на 10-30% без лікування" // економічний вплив
    }
  ],
  "severity_levels": {
    "none": {
      "level": 0,
      "color": "#10B981",
      "description": "Здорова рослина"
    },
    "mild": { "level": 1, "color": "#3B82F6", "description": "Легка хвороба" },
    "moderate": {
      "level": 2,
      "color": "#F59E0B",
      "description": "Помірна хвороба"
    },
    "severe": { "level": 3, "color": "#EF4444", "description": "Тяжка хвороба" }
  },
  "confidence_thresholds": {
    "high_confidence": 0.8,
    "medium_confidence": 0.6,
    "low_confidence": 0.4,
    "uncertain": 0.15
  },
  "treatment_types": {
    "chemical": {
      "name": "Хімічна обробка",
      "description": "Застосування пестицидів"
    },
    "cultural": {
      "name": "Культурні методи",
      "description": "Зміна умов вирощування"
    },
    "preventive": {
      "name": "Профілактика",
      "description": "Запобіганння хворобам"
    }
  }
}
```

---

## 4. **Менеджер конфігурації: ConfigManager**

**Файл:** [backend/app/config_manager.py](backend/app/config_manager.py)

Цей клас відповідає за завантаження та управління конфігурацією:

```python
class ConfigManager:
    def get_class_by_id(self, label: str) -> DiseaseClass:
        """Отримати інформацію про хворобу за ID"""
        return self._disease_classes.get(label)

    def get_severity_for_class(self, label: str) -> SeverityLevel:
        """Отримати рівень серйозності для класу"""
        disease_class = self.get_class_by_id(label)
        if disease_class:
            return self._severity_levels.get(disease_class.severity)
        return None

    def get_confidence_level(self, confidence: float) -> str:
        """Визначити рівень впевненості передбачення"""
        if confidence >= self._confidence_thresholds.high_confidence:
            return "high"
        elif confidence >= self._confidence_thresholds.medium_confidence:
            return "medium"
        elif confidence >= self._confidence_thresholds.low_confidence:
            return "low"
        else:
            return "uncertain"
```

---

## 5. **Структура відповіді API**

**Файл:** [backend/app/models.py](backend/app/models.py)

```python
class TreatmentInfo(BaseModel):
    """Інформація про лікування"""
    chemical: str        # Хімічні методи
    cultural: str        # Культурні методи
    preventive: str      # Профілактика

class PredictionResult(BaseModel):
    """Результат одного передбачення"""
    label: str
    confidence: float
    class_name: str      # назва хвороби на українській
    plant: str           # вид рослини
    disease: str         # тип хвороби
    severity: str        # рівень серйозності
    severity_level: int  # числовий рівень (0-3)
    severity_color: str  # колір для UI (#10B981, #3B82F6, #F59E0B, #EF4444)
    treatment: TreatmentInfo  # ✅ РЕКОМЕНДАЦІЇ
    symptoms: List[str]  # симптоми
    causes: str          # причини
    urgency: str         # термінність
    economic_impact: str # економічний вплив

class PredictionResponse(BaseModel):
    """Повна відповідь від API"""
    predictions: List[PredictionResult]  # топ-5 передбачень
    top_prediction: PredictionResult     # найліпше передбачення
    confidence_level: str                # high/medium/low/uncertain
    model_info: Dict[str, Any]
    inference_ms: int
    timestamp: str
    uncertainty_detected: bool
    max_confidence: float
```

---

## 6. **Приклад повної відповіді**

```json
{
  "predictions": [
    {
      "label": "Potato___Early_blight",
      "confidence": 0.92,
      "class_name": "Рання фітофтора",
      "plant": "Картопля",
      "disease": "Рання фітофтора",
      "severity": "moderate",
      "severity_level": 2,
      "severity_color": "#F59E0B",
      "treatment": {
        "chemical": "Застосовувати мідні фунгіциди або хлоротолоніл",
        "cultural": "Видалити заражене рослинне сміття, покращити циркуляцію повітря",
        "preventive": "Уникати верхнього поливу, вирощувати стійкі сорти"
      },
      "symptoms": [
        "Коричневі або чорні ураження на листках картоплі",
        "Ураження можуть мати жовті ореоли",
        "Швидке поширення у вологих умовах"
      ],
      "causes": "Грибкова інфекція, що впливає на рослини картоплі",
      "urgency": "Середня - лікувати протягом 1-2 тижнів",
      "economic_impact": "Може зменшити врожайність на 10-30% без лікування"
    }
  ],
  "top_prediction": {
    /* як вище */
  },
  "confidence_level": "high",
  "model_info": {
    "name": "Модель виявлення хвороб рослин V2",
    "version": "2.0.0",
    "framework": "tensorflow"
  },
  "inference_ms": 345,
  "timestamp": "2026-01-23T10:30:45.123456",
  "uncertainty_detected": false,
  "max_confidence": 0.92
}
```

---

## 7. **Обробка невизначених передбачень**

Якщо впевненість максимального передбачення менша за **0.15 (15%)**, система генерує спеціальне передбачення "Uncertain Diagnosis":

```python
if max_confidence < uncertainty_threshold:
    uncertain_result = PredictionResult(
        label="uncertain",
        confidence=max_confidence,
        class_name="Uncertain Diagnosis",
        plant="Unknown",
        disease="Uncertain",
        severity="unknown",
        treatment=TreatmentInfo(
            chemical="Consult agricultural expert for proper diagnosis",
            cultural="Ensure proper plant care and monitor for changes",
            preventive="Consider professional plant pathology services"
        ),
        symptoms=[
            "Image quality or plant condition not clear enough for confident diagnosis",
            "Disease symptoms may be early stage or atypical",
            "Multiple diseases may be present"
        ],
        causes="Insufficient visual information for accurate classification",
        urgency="Recommend professional consultation within 1-2 weeks",
        economic_impact="Variable - depends on actual condition"
    )
    detailed_predictions.insert(0, uncertain_result)
```

---

## 8. **Адаптери моделей**

**Файл:** [backend/app/adapters/](backend/app/adapters/)

Система підтримує три типи моделей:

- **TensorFlowAdapter** - для моделей TensorFlow/Keras
- **PyTorchAdapter** - для моделей PyTorch
- **ONNXAdapter** - для ONNX моделей

Кожен адаптер відповідає за:

1. Завантаження моделі
2. Предпроцесинг зображення (масштабування, нормалізація)
3. Передбачення
4. Постпроцесинг (отримання топ-k результатів)

---

## 9. **Алгоритм генерування рекомендацій**

```
1. Користувач завантажує зображення рослини
   ↓
2. API валідує зображення
   ↓
3. ModelService завантажує модель та робить передбачення
   ↓
4. Отримуються 5 найвірогідніших класів з впевненістю
   ↓
5. Для кожного класу система:
   - Отримує DiseaseClass з disease_config.json
   - Отримує SeverityLevel (колір, рівень)
   - Отримує TreatmentInfo (хімічні, культурні, профілактичні методи)
   - Отримує симптоми, причини, термінність, економічний вплив
   ↓
6. Якщо впевненість < 0.15:
   - Додати спеціальне передбачення "Uncertain Diagnosis"
   ↓
7. Повернути JSON з усіма рекомендаціями
```

---

## 10. **Як додати нову хворобу**

1. Розкрити [disease_config.json](backend/app/disease_config.json)
2. Додати новий клас в `classes`:

```json
{
  "id": "Plant__Disease_Name",
  "name": "Назва на українській",
  "plant": "Вид рослини",
  "disease": "Тип хвороби",
  "severity": "mild|moderate|severe",
  "symptoms": ["Симптом 1", "Симптом 2"],
  "causes": "Причина хвороби",
  "treatment": {
    "chemical": "Рекомендація по хімічній обробці",
    "cultural": "Рекомендація по культурним методам",
    "preventive": "Профілактичні заходи"
  },
  "urgency": "Термінність лікування",
  "economic_impact": "Економічний вплив"
}
```

3. Перезагрузити сервер - ConfigManager автоматично завантажить нову конфігурацію

---

## 11. **Ключові переваги архітектури**

✅ **Модульність** - рекомендації зберігаються окремо від моделі
✅ **Гнучкість** - легко додавати нові хвороби без перевтренування
✅ **Багатомовність** - можна мати рекомендації на будь-якій мові
✅ **Масштабованість** - конфіг може містити сотні хвороб
✅ **Прозорість** - кожна рекомендація має чітке походження
✅ **Обробка невизначеності** - система знає, коли вона невпевнена

---

**Резюме:** Система генерує рекомендації, отримуючи клас хвороби від моделі, а потім звертаючись до структурованої конфігурації (`disease_config.json`), яка містить усі знання про лікування, симптоми та заходи для кожної хвороби.
