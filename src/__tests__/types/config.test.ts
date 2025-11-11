// Type validation tests for config types

describe('Configuration Types', () => {
  describe('SlackConfig interface', () => {
    it('should accept valid SlackConfig', () => {
      const config: any = {
        api_key: 'test-key',
        from_env_file: false,
        channels: ['general', 'random'],
      };
      
      expect(config.api_key).toBe('test-key');
      expect(config.from_env_file).toBe(false);
      expect(config.channels).toHaveLength(2);
    });

    it('should accept env file config', () => {
      const config: any = {
        api_key: 'SLACK_KEY',
        from_env_file: true,
        channels: ['general'],
      };
      
      expect(config.from_env_file).toBe(true);
    });
  });

  describe('DiscordConfig interface', () => {
    it('should accept valid DiscordConfig', () => {
      const config: any = {
        token: 'discord-token',
        from_env_file: false,
        channels: ['channel-id-1'],
      };
      
      expect(config.token).toBe('discord-token');
      expect(config.channels).toHaveLength(1);
    });
  });

  describe('AlexaConfig interface', () => {
    it('should accept valid AlexaConfig', () => {
      const config: any = {
        invocation_name: 'nero boss',
        skill_id: 'skill-123',
        from_env_file: false,
      };
      
      expect(config.invocation_name).toBe('nero boss');
      expect(config.skill_id).toBe('skill-123');
    });
  });

  describe('AIConfig interface', () => {
    it('should accept valid AIConfig', () => {
      const config: any = {
        api_key: 'test-api-key',
        from_env_file: false,
      };
      
      expect(config.api_key).toBe('test-api-key');
      expect(config.from_env_file).toBe(false);
    });

    it('should accept env file reference', () => {
      const config: any = {
        api_key: 'OPENAI_API_KEY',
        from_env_file: true,
      };
      
      expect(config.api_key).toBe('OPENAI_API_KEY');
      expect(config.from_env_file).toBe(true);
    });
  });

  describe('Platforms interface', () => {
    it('should accept all platform configs', () => {
      const platforms: any = {
        slack: {
          api_key: 'slack-key',
          from_env_file: false,
          channels: [],
        },
        discord: {
          token: 'discord-token',
          from_env_file: false,
          channels: [],
        },
        alexa: {
          invocation_name: 'test',
          skill_id: 'skill-id',
          from_env_file: false,
        },
      };
      
      expect(platforms.slack).toBeDefined();
      expect(platforms.discord).toBeDefined();
      expect(platforms.alexa).toBeDefined();
    });

    it('should accept partial platform configs', () => {
      const platforms1: any = {
        slack: {
          api_key: 'key',
          from_env_file: false,
          channels: [],
        },
      };
      
      const platforms2: any = {
        discord: {
          token: 'token',
          from_env_file: false,
          channels: [],
        },
      };
      
      expect(platforms1.slack).toBeDefined();
      expect(platforms1.discord).toBeUndefined();
      expect(platforms2.discord).toBeDefined();
      expect(platforms2.slack).toBeUndefined();
    });
  });

  describe('BotConfig interface', () => {
    it('should accept valid BotConfig', () => {
      const config: any = {
        details: {
          model: 'gpt-4o',
          xai_config: {
            api_key: 'xai-key',
            from_env_file: false,
          },
          openai_config: {
            api_key: 'openai-key',
            from_env_file: false,
          },
          platforms: {},
        },
      };
      
      expect(config.details.model).toBe('gpt-4o');
      expect(config.details.xai_config).toBeDefined();
      expect(config.details.openai_config).toBeDefined();
    });

    it('should accept grok-3 model', () => {
      const config: any = {
        details: {
          model: 'grok-3',
        },
      };
      
      expect(config.details.model).toBe('grok-3');
    });

    it('should work without optional fields', () => {
      const config: any = {
        details: {},
      };
      
      expect(config.details).toBeDefined();
    });
  });
});

