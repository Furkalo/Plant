import { PredictionResult } from "@/types/api";
import {
  AlertTriangle,
  Clock,
  Shield,
  Zap,
  Eye,
  AlertCircle,
  DollarSign,
  Activity,
} from "lucide-react";

interface PredictionCardProps {
  prediction: PredictionResult;
}

export function PredictionCard({ prediction }: PredictionCardProps) {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "low":
        return "text-green-600 bg-green-100";
      case "medium":
        return "text-yellow-600 bg-yellow-100";
      case "high":
        return "text-red-600 bg-red-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "low":
        return <Shield className="h-4 w-4" />;
      case "medium":
        return <Clock className="h-4 w-4" />;
      case "high":
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <Zap className="h-4 w-4" />;
    }
  };

  const formatConfidence = (confidence: number) => {
    return `${(confidence * 100).toFixed(1)}%`;
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div className="card p-6">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">
            Результати виявлення
          </h2>
          <div className="text-sm text-gray-500">
            {prediction.timestamp
              ? formatDate(prediction.timestamp)
              : new Date().toLocaleString()}
          </div>
        </div>

        {/* Disease Information */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-lg bg-gray-50 p-4">
            <h3 className="mb-2 text-sm font-medium text-gray-700">Хвороба</h3>
            <p className="text-lg font-semibold text-gray-900">
              {prediction.disease === "None"
                ? `Здорова ${prediction.plant}`
                : prediction.disease}
            </p>
          </div>

          <div className="rounded-lg bg-gray-50 p-4">
            <h3 className="mb-2 text-sm font-medium text-gray-700">
              Достовірність
            </h3>
            <p className="text-lg font-semibold text-gray-900">
              {formatConfidence(prediction.confidence)}
            </p>
          </div>

          <div className="rounded-lg bg-gray-50 p-4">
            <h3 className="mb-2 text-sm font-medium text-gray-700">Тяжкість</h3>
            <div
              className={`inline-flex items-center space-x-2 rounded-full px-3 py-1 text-sm font-medium ${getSeverityColor(
                prediction.severity
              )}`}
            >
              {getSeverityIcon(prediction.severity)}
              <span className="capitalize">{prediction.severity}</span>
            </div>
          </div>
        </div>

        {/* Disease Details */}
        {(prediction.symptoms?.length ||
          prediction.causes ||
          prediction.urgency ||
          prediction.economic_impact) && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Інформація про хворобу
            </h3>

            {/* Symptoms */}
            {prediction.symptoms && prediction.symptoms.length > 0 && (
              <div className="rounded-lg bg-blue-50 p-4">
                <h4 className="mb-2 flex items-center font-medium text-blue-900">
                  <Eye className="mr-2 h-4 w-4" />
                  Симптоми, на які варто звернути увагу
                </h4>
                <ul className="space-y-1 text-sm text-blue-800">
                  {prediction.symptoms.map((symptom, index) => (
                    <li key={index} className="flex items-start">
                      <span className="mr-2">•</span>
                      <span>{symptom}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Causes */}
            {prediction.causes && prediction.causes.trim().length > 0 && (
              <div className="rounded-lg bg-amber-50 p-4">
                <h4 className="mb-2 flex items-center font-medium text-amber-900">
                  <AlertCircle className="mr-2 h-4 w-4" />
                  Що спричиняє цю хворобу
                </h4>
                <p className="text-sm text-amber-800">{prediction.causes}</p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Urgency */}
              {prediction.urgency && prediction.urgency.trim().length > 0 && (
                <div className="rounded-lg bg-red-50 p-4">
                  <h4 className="mb-2 flex items-center font-medium text-red-900">
                    <Activity className="mr-2 h-4 w-4" />
                    Терміновість лікування
                  </h4>
                  <p className="text-sm text-red-800">{prediction.urgency}</p>
                </div>
              )}

              {/* Economic Impact */}
              {prediction.economic_impact &&
                prediction.economic_impact.trim().length > 0 && (
                  <div className="rounded-lg bg-purple-50 p-4">
                    <h4 className="mb-2 flex items-center font-medium text-purple-900">
                      <DollarSign className="mr-2 h-4 w-4" />
                      Економічний вплив
                    </h4>
                    <p className="text-sm text-purple-800">
                      {prediction.economic_impact}
                    </p>
                  </div>
                )}
            </div>
          </div>
        )}

        {/* Treatment Recommendations */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Рекомендації щодо лікування
          </h3>

          {/* Chemical Treatments */}
          {prediction.treatment?.chemical &&
            prediction.treatment.chemical.trim().length > 0 && (
              <div className="rounded-lg bg-blue-50 p-4">
                <h4 className="mb-2 flex items-center font-medium text-blue-900">
                  <Zap className="mr-2 h-4 w-4" />
                  Хімічні обробки
                </h4>
                <p className="text-sm text-blue-800">
                  {prediction.treatment.chemical}
                </p>
              </div>
            )}

          {/* Cultural Treatments */}
          {prediction.treatment?.cultural &&
            prediction.treatment.cultural.trim().length > 0 && (
              <div className="rounded-lg bg-green-50 p-4">
                <h4 className="mb-2 flex items-center font-medium text-green-900">
                  <Shield className="mr-2 h-4 w-4" />
                  Культурні практики
                </h4>
                <p className="text-sm text-green-800">
                  {prediction.treatment.cultural}
                </p>
              </div>
            )}

          {/* Preventive Measures */}
          {prediction.treatment?.preventive &&
            prediction.treatment.preventive.trim().length > 0 && (
              <div className="rounded-lg bg-yellow-50 p-4">
                <h4 className="mb-2 flex items-center font-medium text-yellow-900">
                  <Clock className="mr-2 h-4 w-4" />
                  Профілактичні заходи
                </h4>
                <p className="text-sm text-yellow-800">
                  {prediction.treatment.preventive}
                </p>
              </div>
            )}
        </div>

        {/* Footer Note */}
        <div className="rounded-lg bg-gray-50 p-4">
          <p className="text-sm text-gray-600">
            <strong>Примітка:</strong> Ці рекомендації створені за допомогою
            аналізу ШІ. Для важких випадків або професійних
            сільськогосподарських операцій, будь ласка, зверніться до
            сільськогосподарських експертів або місцевих служб розширення для
            отримання персоналізованої консультації.
          </p>
        </div>
      </div>
    </div>
  );
}
