import { Leaf, Users, Target, Zap } from "lucide-react";

export function AboutPage() {
  return (
    <div className="container py-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="mb-4 text-4xl font-bold text-gray-900">
            Виявлення хвороб рослин
          </h1>
          <p className="mx-auto max-w-3xl text-xl text-gray-600">
            Система на основі ШІ, розроблена для допомоги фермерам, садівникам
            та сільськогосподарським професіоналам швидко та точно
            ідентифікувати хвороби рослин.
          </p>
        </div>

        {/* Features */}
        <div className="mb-12">
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Технології</h2>

            <div className="card bg-gray-50 p-6">
              <h3 className="mb-3 font-semibold text-gray-900">
                Моделі машинного навчання
              </h3>
              <ul className="space-y-2 text-gray-700">
                <li>• TensorFlow моделі глибокого навчання</li>
                <li>• PyTorch нейронні мережі</li>
                <li>• Підтримка моделей ONNX</li>
                <li>• Згорткові нейронні мережі (CNN)</li>
              </ul>
            </div>

            <div className="card bg-gray-50 p-6">
              <h3 className="mb-3 font-semibold text-gray-900">
                Сучасний веб-стек
              </h3>
              <ul className="space-y-2 text-gray-700">
                <li>• React + TypeScript frontend</li>
                <li>• FastAPI Python backend</li>
                <li>• Docker контейнеризація</li>
                <li>• Redis кешування</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Supported Diseases */}
        <div className="card mb-8 p-8">
          <h2 className="mb-6 text-2xl font-bold text-gray-900">
            Підтримувані хвороби рослин
          </h2>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div>
              <h3 className="mb-3 font-semibold text-gray-900">Яблуко</h3>
              <ul className="space-y-1 text-sm text-gray-700">
                <li>• Парша яблуні</li>
                <li>• Чорна гниль</li>
                <li>• Іржа яблуні</li>
                <li>• Здорове</li>
              </ul>
            </div>

            <div>
              <h3 className="mb-3 font-semibold text-gray-900">Кукурудза</h3>
              <ul className="space-y-1 text-sm text-gray-700">
                <li>• Плямистість листя Cercospora</li>
                <li>• Звичайна іржа</li>
                <li>• Північна плямистість листя</li>
                <li>• Здорова</li>
              </ul>
            </div>

            <div>
              <h3 className="mb-3 font-semibold text-gray-900">Виноград</h3>
              <ul className="space-y-1 text-sm text-gray-700">
                <li>• Чорна гниль</li>
                <li>• Еска (чорна віспа)</li>
                <li>• В'янення листя</li>
                <li>• Здоровий</li>
              </ul>
            </div>

            <div>
              <h3 className="mb-3 font-semibold text-gray-900">Картопля</h3>
              <ul className="space-y-1 text-sm text-gray-700">
                <li>• Рання плямистість</li>
                <li>• Пізня плямистість</li>
                <li>• Здорова</li>
              </ul>
            </div>

            <div>
              <h3 className="mb-3 font-semibold text-gray-900">Томати</h3>
              <ul className="space-y-1 text-sm text-gray-700">
                <li>• Бактеріальні плями</li>
                <li>• Рання плямистість</li>
                <li>• Пізня плямистість</li>
                <li>• Пліснява листя</li>
                <li>• Плямистість листя Septoria</li>
                <li>• Павутинний кліщ</li>
                <li>• Цільова пляма</li>
                <li>• Жовта курчава листя вірус</li>
                <li>• Мозаїчний вірус</li>
                <li>• Здорові</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="card border-yellow-200 bg-yellow-50 p-6">
          <h3 className="mb-2 font-semibold text-yellow-900">Попередження</h3>
          <p className="text-sm text-yellow-800">
            Ця система ШІ надає пропозиції щодо виявлення хвороб на основі
            аналізу зображень. Результати слід використовувати лише як попередню
            оцінку. Для критичних сільськогосподарських рішень рекомендується
            професійна діагностика від кваліфікованих сільськогосподарських
            експертів або фітопатологів. Точність прогнозів може варіюватися
            залежно від якості зображення, умов освітлення та стадій
            прогресування хвороби.
          </p>
        </div>
      </div>
    </div>
  );
}
