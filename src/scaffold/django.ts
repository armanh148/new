import type { ProjectFile } from "../lib/files.js";
import {
  envExample,
  file,
  gitignore,
  projectReadme,
  dockerIgnore,
  type TemplateInput,
} from "./common.js";

const SETTINGS_TEMPLATE = (useEnv: boolean): string => `from pathlib import Path
${useEnv ? "" : "import os\n"}
from django.core.exceptions import ImproperlyConfigured
from dotenv import load_dotenv
${useEnv ? "\nfrom .env import env\n" : ""}
BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

${useEnv ? `SECRET_KEY = env.django_secret_key
DEBUG = env.django_debug
ALLOWED_HOSTS = env.django_allowed_hosts
CORS_ALLOWED_ORIGINS = env.cors_allowed_origins` : `def _env_list(name: str, default: str) -> list[str]:
    return [item.strip() for item in os.getenv(name, default).split(",") if item.strip()]


def _env_bool(name: str, default: bool) -> bool:
    value = os.getenv(name)
    if value is None:
        return default
    return value.lower() in {"1", "true", "yes", "on"}


SECRET_KEY = os.getenv("DJANGO_SECRET_KEY", "dev-only-change-me")
DEBUG = _env_bool("DJANGO_DEBUG", True)
ALLOWED_HOSTS = _env_list("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1")
CORS_ALLOWED_ORIGINS = _env_list("CORS_ALLOWED_ORIGINS", "http://localhost:5173")`}

if not DEBUG and SECRET_KEY == "dev-only-change-me":
    raise ImproperlyConfigured("Set DJANGO_SECRET_KEY before running with DJANGO_DEBUG=false.")

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "corsheaders",
    "rest_framework",
    "api",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"
ASGI_APPLICATION = "config.asgi.application"

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": BASE_DIR / "db.sqlite3",
    }
}

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "whitenoise.storage.CompressedStaticFilesStorage"},
}

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

REST_FRAMEWORK = {
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.AllowAny"],
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 20,
    "DEFAULT_RENDERER_CLASSES": (
        [
            "rest_framework.renderers.JSONRenderer",
            "rest_framework.renderers.BrowsableAPIRenderer",
        ]
        if DEBUG
        else ["rest_framework.renderers.JSONRenderer"]
    ),
}
`;

const ENV_CONFIG = `from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


def _split(value: str) -> list[str]:
    return [item.strip() for item in value.split(",") if item.strip()]


def _bool(value: str | None, default: bool) -> bool:
    if value is None:
        return default
    return value.lower() in {"1", "true", "yes", "on"}


@dataclass(frozen=True)
class Env:
    django_secret_key: str
    django_debug: bool
    django_allowed_hosts: list[str]
    cors_allowed_origins: list[str]


env = Env(
    django_secret_key=os.getenv("DJANGO_SECRET_KEY", "dev-only-change-me"),
    django_debug=_bool(os.getenv("DJANGO_DEBUG"), True),
    django_allowed_hosts=_split(os.getenv("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1")),
    cors_allowed_origins=_split(os.getenv("CORS_ALLOWED_ORIGINS", "http://localhost:5173")),
)
`;

const MANAGE_PY = `#!/usr/bin/env python
"""Django's command-line utility for administrative tasks."""
import os
import sys


def main() -> None:
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
    try:
        from django.core.management import execute_from_command_line
    except ImportError as exc:
        raise ImportError(
            "Could not import Django. Is it installed and is your virtual environment active?"
        ) from exc
    execute_from_command_line(sys.argv)


if __name__ == "__main__":
    main()
`;

const WSGI = `import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

application = get_wsgi_application()
`;

const ASGI = `import os

from django.core.asgi import get_asgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

application = get_asgi_application()
`;

const URLS = `from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("api.urls")),
]
`;

const API_APPS = `from django.apps import AppConfig


class ApiConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "api"
`;

const API_MODELS = `from django.db import models


class Note(models.Model):
    title = models.CharField(max_length=120)
    body = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.title
`;

const API_SERIALIZERS = `from rest_framework import serializers

from .models import Note


class NoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Note
        fields = ["id", "title", "body", "created_at"]
        read_only_fields = ["id", "created_at"]
`;

const API_VIEWS = `from rest_framework import viewsets

from .models import Note
from .serializers import NoteSerializer


class NoteViewSet(viewsets.ModelViewSet):
    queryset = Note.objects.all()
    serializer_class = NoteSerializer
`;

const API_ADMIN = `from django.contrib import admin

from .models import Note


@admin.register(Note)
class NoteAdmin(admin.ModelAdmin):
    list_display = ["title", "created_at"]
    search_fields = ["title", "body"]
`;

const API_HEALTH = `from django.http import HttpRequest, JsonResponse


def health(_request: HttpRequest) -> JsonResponse:
    return JsonResponse({"status": "ok"})
`;

const API_URLS = `from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .health import health
from .views import NoteViewSet

router = DefaultRouter()
router.register("notes", NoteViewSet, basename="note")

urlpatterns = [
    path("health/", health, name="health"),
    path("", include(router.urls)),
]
`;

const MIGRATION = `from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="Note",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                ("title", models.CharField(max_length=120)),
                ("body", models.TextField(blank=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
            ],
            options={"ordering": ["-created_at"]},
        ),
    ]
`;

const TESTS = `import pytest
from rest_framework.test import APIClient

from api.models import Note


@pytest.mark.django_db
def test_health_endpoint() -> None:
    response = APIClient().get("/api/health/")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


@pytest.mark.django_db
def test_create_note() -> None:
    response = APIClient().post(
        "/api/notes/",
        {"title": "First note", "body": "Hello"},
        format="json",
    )
    assert response.status_code == 201
    assert Note.objects.count() == 1
    assert response.json()["title"] == "First note"


@pytest.mark.django_db
def test_reject_empty_title() -> None:
    response = APIClient().post("/api/notes/", {"title": ""}, format="json")
    assert response.status_code == 400
`;

const PYTEST_INI = `[pytest]
DJANGO_SETTINGS_MODULE = config.settings
python_files = tests.py test_*.py *_tests.py
`;

const RUFF_PYPROJECT = `[tool.ruff]
target-version = "py311"
line-length = 100

[tool.ruff.lint]
select = ["E", "F", "I", "B", "UP"]
`;

const DOCKERFILE = `FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \\
    PYTHONUNBUFFERED=1

WORKDIR /app

RUN addgroup --system app && adduser --system --ingroup app app

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY . .
RUN DJANGO_DEBUG=true python manage.py collectstatic --noinput

ENV DJANGO_DEBUG=false
ENV DJANGO_ALLOWED_HOSTS=*

USER app
EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=3s \\
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/health/')" || exit 1

CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "2"]
`;

export function buildDjangoProject(input: TemplateInput): ProjectFile[] {
  const { features } = input;
  const useEnv = features.has("env-example");
  const devRequirements: string[] = [];

  const quickStart = [
    "python -m venv .venv",
    "# Activate the virtual environment for your shell, then:",
    "pip install -r requirements.txt",
  ];
  if (features.has("testing") || features.has("linting")) {
    quickStart.push("pip install -r requirements-dev.txt");
  }
  quickStart.push("python manage.py migrate", "python manage.py runserver");

  const files: ProjectFile[] = [
    file("manage.py", MANAGE_PY),
    file("config/__init__.py", ""),
    file("config/settings.py", SETTINGS_TEMPLATE(useEnv)),
    file("config/urls.py", URLS),
    file("config/wsgi.py", WSGI),
    file("config/asgi.py", ASGI),
    file("api/__init__.py", ""),
    file("api/apps.py", API_APPS),
    file("api/models.py", API_MODELS),
    file("api/serializers.py", API_SERIALIZERS),
    file("api/views.py", API_VIEWS),
    file("api/admin.py", API_ADMIN),
    file("api/health.py", API_HEALTH),
    file("api/urls.py", API_URLS),
    file("api/migrations/__init__.py", ""),
    file("api/migrations/0001_initial.py", MIGRATION),
    file("requirements.txt", requirements(features.has("docker"))),
    file("staticfiles/.gitkeep", ""),
    envExample(input),
    gitignore(input),
    projectReadme(input, quickStart),
  ];

  if (useEnv) {
    files.push(file("config/env.py", ENV_CONFIG));
  }

  if (features.has("testing")) {
    devRequirements.push("pytest>=8.3,<9.0", "pytest-django>=4.9,<5.0");
    files.push(
      file("pytest.ini", PYTEST_INI),
      file("api/tests/__init__.py", ""),
      file("api/tests/test_notes.py", TESTS),
    );
  }
  if (features.has("linting")) {
    devRequirements.push("ruff>=0.9,<1.0");
    files.push(file("pyproject.toml", RUFF_PYPROJECT));
  }
  if (devRequirements.length > 0) {
    files.push(file("requirements-dev.txt", `${devRequirements.join("\n")}\n`));
  }

  if (features.has("docker")) {
    files.push(file("Dockerfile", DOCKERFILE), dockerIgnore(input));
  }

  return files;
}

function requirements(includeGunicorn: boolean): string {
  const lines = [
    "Django>=5.2,<7.0",
    "djangorestframework>=3.16,<4.0",
    "django-cors-headers>=4.7,<6.0",
    "python-dotenv>=1.1,<2.0",
    "whitenoise>=6.9,<7.0",
  ];
  if (includeGunicorn) {
    lines.push("gunicorn>=23.0,<24.0");
  }
  return `${lines.join("\n")}\n`;
}
