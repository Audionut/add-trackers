FROM python:3.12-slim-trixie

ENV DEBIAN_FRONTEND=noninteractive \
    PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=1 \
    VIRTUAL_ENV=/venv \
    TZ=Europe/Amsterdam

ENV PATH="/venv/bin:${PATH}"

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    git \
    curl \
    jq \
    ca-certificates \
    tzdata \
    procps \
    && rm -rf /var/lib/apt/lists/*

# Verify FFmpeg capabilities
RUN ffmpeg -version \
    && ffmpeg -demuxers 2>/dev/null | grep -w dvdvideo \
    && ffprobe -demuxers 2>/dev/null | grep -w dvdvideo \
    && ffmpeg -filters 2>/dev/null | grep -w zscale \
    && ffmpeg -filters 2>/dev/null | grep -w tonemap

# Create Python virtual environment
RUN python3 -m venv /venv \
    && pip install --upgrade pip setuptools wheel

# Clone repository
ARG REPO_REF=main

RUN git clone --depth 1 --branch "${REPO_REF}" \
    https://github.com/Audionut/add-trackers.git \
    /add-trackers

WORKDIR /add-trackers

# Install Python dependencies
RUN pip install -r requirements.txt \
    && pip check

# Keep container running for manual execution
CMD ["sleep", "infinity"]