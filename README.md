# SignalCell

A multi-component system for processing GitHub events and API services. SignalCell consists of a TypeScript/Bun worker that ingests GitHub events and a Python/FastAPI REST API server for processing and serving data.

## Architecture

```
SignalCell
├── worker/     TypeScript/Bun GitHub event ingest worker
├── api/        Python/FastAPI REST API server
└── docs/       Project documentation and configuration
```

## Components

### Worker (TypeScript/Bun)
- Polls GitHub events API for repository activity
- Filters for relevant event types (pushes, PRs, issues, etc.)
- Forwards processed events to the API layer
- Built with Bun for fast TypeScript execution

### API (Python/FastAPI)
- Receives events from the worker component
- Processes and stores event data
- Provides REST API endpoints for querying events
- Built with FastAPI for high-performance async API handling

## Quick Start

### Prerequisites
- [Bun](https://bun.sh) v1.2.19 or later
- Python 3.8+ 
- GitHub personal access token

### Setup

1. **Clone and install dependencies:**
   ```bash
   git clone <repository-url>
   cd signalcell
   ```

2. **Configure environment:**
   ```bash
   # Create worker environment file
   echo "GITHUB_TOKEN=your_github_token_here" > worker/.env
   ```

3. **Install worker dependencies:**
   ```bash
   cd worker
   bun install
   ```

4. **Install API dependencies:**
   ```bash
   cd ../api
   python -m pip install -r requirements.txt
   ```

### Running the Services

**Start the API server:**
```bash
cd api
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**Start the worker (in a separate terminal):**
```bash
cd worker
bun run dev
```

## Development

Each component can be developed independently:

### Worker Development
```bash
cd worker
bun run dev          # Run with hot reload
bun run start        # Run production mode
bun test            # Run tests
```

### API Development  
```bash
cd api
python -m uvicorn main:app --reload    # Run with hot reload
```

## API Endpoints

- `GET /` - Root endpoint
- `GET /health` - Health check
- Additional endpoints documented in the FastAPI interactive docs at `http://localhost:8000/docs`

## Environment Variables

| Variable | Component | Description |
|----------|-----------|-------------|
| `GITHUB_TOKEN` | Worker | GitHub personal access token for API access |

## Project Structure

```
signalcell/
├── README.md
├── CLAUDE.md              # Project-wide instructions
├── worker/
│   ├── CLAUDE.md          # Bun-specific instructions
│   ├── package.json       # Bun dependencies and scripts
│   ├── tsconfig.json      # TypeScript configuration
│   ├── github-ingest.ts   # Main worker script
│   └── .env               # Environment variables (create manually)
└── api/
    ├── CLAUDE.md          # FastAPI-specific instructions
    ├── main.py            # FastAPI application entry point
    ├── requirements.txt   # Python dependencies
    └── venv/              # Python virtual environment
```

## Contributing

1. Each component has its own development workflow - see component-specific CLAUDE.md files
2. Follow existing code conventions and patterns
3. Test changes locally before submitting PRs
4. Update documentation when adding new features

## Technology Stack

- **Worker**: TypeScript, Bun runtime, GitHub API
- **API**: Python, FastAPI, Uvicorn
- **Documentation**: Markdown, GitHub integration
