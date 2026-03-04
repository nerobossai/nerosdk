export interface SlackConfig {
    api_key: string;
    from_env_file: boolean;
    channels: string[];
}

export interface DiscordConfig {
    token: string;
    from_env_file: boolean;
    channels: string[];
}

export interface AlexaConfig {
    invocation_name: string;
    skill_id: string;
    from_env_file: boolean;
}

export interface Platforms {
    slack?: SlackConfig;
    discord?: DiscordConfig;
    alexa?: AlexaConfig;
}

export interface AIConfig {
    api_key: string;
    from_env_file: boolean;
}

export interface CloudWatchConfig {
    enabled: boolean;
    log_group_name: string;
    log_stream_name: string;
    region?: string;
    access_key_id?: string;
    secret_access_key?: string;
    from_env_file?: boolean;
}

export interface LoggerConfigType {
    enabled?: boolean;
    level?: "error" | "warn" | "info" | "debug" | "verbose" | "silly";
    enabled_levels?: ("error" | "warn" | "info" | "debug" | "verbose" | "silly")[];
    console?: boolean;
    cloudwatch?: CloudWatchConfig;
}

// Add to your existing BotConfig interface:
export interface BotConfig {
    details: {
        // ... existing properties ...
        model?: "gpt-4o" | "grok-3";
        xai_config?: AIConfig;
        openai_config?: AIConfig;
        platforms?: Platforms;
        logger?: LoggerConfigType;
    }
}  
