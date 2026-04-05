PROJECT_ID  := daily-report-492308
REGION      := asia-northeast1
SERVICE     := daily-report
REGISTRY    := $(REGION)-docker.pkg.dev
IMAGE       := $(REGISTRY)/$(PROJECT_ID)/$(SERVICE)/app
TAG         := $(shell git rev-parse --short HEAD)

.PHONY: help build push deploy logs

help:
	@echo "Usage:"
	@echo "  make build    - Docker イメージをビルド"
	@echo "  make push     - Artifact Registry にプッシュ"
	@echo "  make deploy   - Cloud Run にデプロイ（build + push を含む）"
	@echo "  make logs     - Cloud Run のログを表示"

build:
	docker build -t $(IMAGE):$(TAG) -t $(IMAGE):latest .

push:
	gcloud auth configure-docker $(REGISTRY) --quiet
	docker push $(IMAGE):$(TAG)
	docker push $(IMAGE):latest

deploy: build push
	gcloud run deploy $(SERVICE) \
		--image $(IMAGE):$(TAG) \
		--region $(REGION) \
		--project $(PROJECT_ID) \
		--platform managed \
		--allow-unauthenticated \
		--port 8080 \
		--quiet
	@echo "Deploy complete: https://$(shell gcloud run services describe $(SERVICE) --region $(REGION) --project $(PROJECT_ID) --format 'value(status.url)')"

logs:
	gcloud run services logs read $(SERVICE) \
		--region $(REGION) \
		--project $(PROJECT_ID) \
		--limit 100
