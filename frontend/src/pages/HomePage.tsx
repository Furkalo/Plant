import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { useMutation } from "@tanstack/react-query";
import { Upload, AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { predict } from "@/services/api";
import { PredictionResult } from "@/types/api";
import { PredictionCard } from "@/components/PredictionCard";

export function HomePage() {
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);

  const mutation = useMutation({
    mutationFn: predict,
    onSuccess: (data) => {
      setPrediction(data);
    },
    onError: (error) => {
      console.error("Prediction error:", error);
    },
  });

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (file) {
        setPrediction(null);
        mutation.mutate(file);
      }
    },
    [mutation]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".webp"],
    },
    multiple: false,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  return (
    <div className="container py-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="mb-4 text-4xl font-bold text-gray-900">
            Виявлення хвороб рослин
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-gray-600">
            Завантажте зображення листка рослини, щоб виявити хвороби та
            отримати рекомендації щодо лікування за допомогою нашої системи на
            основі ШІ.
          </p>
        </div>

        {/* Upload Area */}
        <div className="mb-8">
          <div
            {...getRootProps()}
            className={`cursor-pointer rounded-lg border-2 border-dashed p-8 text-center transition-colors ${
              isDragActive
                ? "border-primary-500 bg-primary-50"
                : "border-gray-300 hover:border-primary-400 hover:bg-gray-50"
            }`}
          >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center space-y-4">
              <Upload className="h-12 w-12 text-gray-400" />
              <div>
                <p className="text-lg font-medium text-gray-900">
                  {isDragActive
                    ? "Перетягніть зображення сюди..."
                    : "Перетягніть зображення або клацніть, щоб вибрати"}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  PNG, JPG, JPEG, WEBP до 10MB
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {mutation.isPending && (
          <div className="card mb-8 p-6">
            <div className="flex items-center justify-center space-x-3">
              <Loader2 className="h-6 w-6 animate-spin text-primary-600" />
              <span className="text-lg font-medium text-gray-900">
                Аналіз зображення...
              </span>
            </div>
          </div>
        )}

        {/* Error State */}
        {mutation.isError && (
          <div className="card mb-8 border-danger-200 bg-danger-50 p-6">
            <div className="flex items-center space-x-3">
              <AlertCircle className="h-6 w-6 text-danger-600" />
              <div>
                <h3 className="text-lg font-medium text-danger-900">
                  Аналіз не вдався
                </h3>
                <p className="mt-1 text-danger-700">
                  {(mutation.error as any)?.message ||
                    "Сталася помилка під час аналізу зображення."}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Success State */}
        {prediction && !mutation.isPending && (
          <div className="space-y-6">
            <div className="card border-primary-200 bg-primary-50 p-6">
              <div className="flex items-center space-x-3">
                <CheckCircle className="h-6 w-6 text-primary-600" />
                <div>
                  <h3 className="text-lg font-medium text-primary-900">
                    Аналіз завершено
                  </h3>
                  <p className="mt-1 text-primary-700">
                    Аналіз виявлення хвороб завершено успішно.
                  </p>
                </div>
              </div>
            </div>

            <PredictionCard prediction={prediction} />
          </div>
        )}

        {/* Features */}
        {!prediction && !mutation.isPending && (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3"></div>
        )}
      </div>
    </div>
  );
}
