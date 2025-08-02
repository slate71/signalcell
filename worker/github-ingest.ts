interface GitHubEvent {
  id: string;
  type: string;
  actor: {
    login: string;
  };
  repo: {
    name: string;
  };
  created_at: string;
  payload: any;
}

interface FilteredEvent {
  type: string;
  repo: string;
  actor: string;
  created_at: string;
  message?: string;
}

function isGitHubEvent(obj: any): obj is GitHubEvent {
  return obj && 
         typeof obj.id === 'string' &&
         typeof obj.type === 'string' &&
         obj.actor && typeof obj.actor.login === 'string' &&
         obj.repo && typeof obj.repo.name === 'string' &&
         typeof obj.created_at === 'string';
}

class GitHubIngestWorker {
  private lastSeenId: string = '';
  private seenEventIds = new Set<string>();
  private readonly githubToken: string;
  private readonly apiEndpoint: string;
  private readonly relevantEventTypes = new Set(['PushEvent', 'PullRequestEvent', 'IssuesEvent']);

  constructor(githubToken: string, apiEndpoint: string = 'http://localhost:8000/api/interpret') {
    this.githubToken = githubToken;
    this.apiEndpoint = apiEndpoint;
  }

  async fetchGitHubEvents(): Promise<GitHubEvent[]> {
    try {
      const response = await fetch('https://api.github.com/events', {
        headers: {
          'Authorization': `token ${this.githubToken}`,
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'github-ingest-worker'
        }
      });

      if (!response.ok) {
        throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      if (!Array.isArray(data)) {
        console.error('GitHub API returned non-array response');
        return [];
      }
      
      return data.filter(isGitHubEvent);
    } catch (error) {
      console.error('Failed to fetch GitHub events:', error);
      return [];
    }
  }

  filterNewEvents(events: GitHubEvent[]): GitHubEvent[] {
    const newEvents: GitHubEvent[] = [];
    
    for (const event of events) {
      if (this.seenEventIds.has(event.id)) {
        continue;
      }
      
      if (this.relevantEventTypes.has(event.type)) {
        newEvents.push(event);
        this.seenEventIds.add(event.id);
      }
    }

    const firstEvent = events[0];
    if (firstEvent) {
      this.lastSeenId = firstEvent.id;
    }

    return newEvents;
  }

  extractEventData(event: GitHubEvent): FilteredEvent {
    const filtered: FilteredEvent = {
      type: event.type,
      repo: event.repo.name,
      actor: event.actor.login,
      created_at: event.created_at
    };

    if (event.type === 'PushEvent' && event.payload.commits?.length > 0) {
      filtered.message = event.payload.commits[0].message;
    } else if (event.type === 'PullRequestEvent') {
      filtered.message = event.payload.pull_request?.title;
    } else if (event.type === 'IssuesEvent') {
      filtered.message = event.payload.issue?.title;
    }

    return filtered;
  }

  async forwardEvent(event: FilteredEvent): Promise<void> {
    try {
      const apiPayload = {
        event_type: event.type,
        payload: {
          repo: event.repo,
          actor: event.actor,
          message: event.message
        },
        timestamp: event.created_at
      };

      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(apiPayload)
      });

      if (response.ok) {
        console.log(`✓ Forwarded ${event.type} from ${event.repo}`);
      } else {
        console.error(`✗ Failed to forward ${event.type} from ${event.repo}: ${response.status}`);
      }
    } catch (error) {
      console.error(`✗ Network error forwarding ${event.type} from ${event.repo}:`, error);
    }
  }

  async processEvents(): Promise<void> {
    console.log('Polling GitHub events...');
    
    const events = await this.fetchGitHubEvents();
    if (events.length === 0) {
      console.log('No events received');
      return;
    }

    const newEvents = this.filterNewEvents(events);
    console.log(`Found ${newEvents.length} new relevant events`);

    for (const event of newEvents) {
      const filteredEvent = this.extractEventData(event);
      await this.forwardEvent(filteredEvent);
    }
  }

  start(): void {
    console.log('Starting GitHub ingest worker...');
    console.log(`Polling every 30 seconds`);
    console.log(`Forwarding to: ${this.apiEndpoint}`);
    console.log(`Tracking event types: ${Array.from(this.relevantEventTypes).join(', ')}`);

    this.processEvents();
    setInterval(() => {
      this.processEvents();
    }, 30000);
  }
}

const githubToken = process.env.GITHUB_TOKEN;
if (!githubToken) {
  console.error('GITHUB_TOKEN environment variable is required');
  process.exit(1);
}

const worker = new GitHubIngestWorker(githubToken);
worker.start();