import { SvmAgentKits } from '../../sendai/agentkit';
import { ISvmAgentKit } from '../../utils/interfaces';

// Mock SolanaAgentKit
jest.mock('solana-agent-kit', () => ({
  SolanaAgentKit: jest.fn().mockImplementation(() => ({
    address: 'mock-address',
    connection: 'mock-connection',
  })),
}));

describe('SvmAgentKits', () => {
  beforeEach(() => {
    // Reset the kits before each test
    SvmAgentKits.kits = {};
  });

  describe('create', () => {
    it('should create a new agent kit', async () => {
      const config: ISvmAgentKit = {
        name: 'test-kit',
        tweet_catch_phrase: 'test phrase',
        environments: {
          rpc_endpoint: 'https://api.mainnet-beta.solana.com',
          private_key: 'test-private-key',
        },
        from_env_file: false,
      };

      await SvmAgentKits.create(config);

      expect(SvmAgentKits.kits['test-kit']).toBeDefined();
    });

    it('should store raw configuration', async () => {
      const config: ISvmAgentKit = {
        name: 'test-kit',
        tweet_catch_phrase: 'test phrase',
        environments: {
          rpc_endpoint: 'https://api.mainnet-beta.solana.com',
          private_key: 'test-private-key',
        },
        from_env_file: false,
      };

      await SvmAgentKits.create(config);

      expect(SvmAgentKits.kits['test-kit'].raw).toEqual(config);
    });

    it('should throw error if agent kit already exists', async () => {
      const config: ISvmAgentKit = {
        name: 'duplicate-kit',
        tweet_catch_phrase: 'test phrase',
        environments: {
          rpc_endpoint: 'https://api.mainnet-beta.solana.com',
          private_key: 'test-private-key',
        },
        from_env_file: false,
      };

      await SvmAgentKits.create(config);

      await expect(SvmAgentKits.create(config)).rejects.toThrow(
        'agent kit already configured'
      );
    });

    it('should create agent with config from environment variables', async () => {
      process.env.TEST_RPC = 'https://api.mainnet-beta.solana.com';
      process.env.TEST_KEY = 'env-private-key';

      const config: ISvmAgentKit = {
        name: 'env-kit',
        tweet_catch_phrase: 'env phrase',
        environments: {
          rpc_endpoint: 'TEST_RPC',
          private_key: 'TEST_KEY',
        },
        from_env_file: true,
      };

      await SvmAgentKits.create(config);

      expect(SvmAgentKits.kits['env-kit']).toBeDefined();
    });

    it('should handle multiple agent kits', async () => {
      const config1: ISvmAgentKit = {
        name: 'kit-1',
        tweet_catch_phrase: 'phrase 1',
        environments: {
          rpc_endpoint: 'https://api.mainnet-beta.solana.com',
          private_key: 'key-1',
        },
        from_env_file: false,
      };

      const config2: ISvmAgentKit = {
        name: 'kit-2',
        tweet_catch_phrase: 'phrase 2',
        environments: {
          rpc_endpoint: 'https://api.devnet.solana.com',
          private_key: 'key-2',
        },
        from_env_file: false,
      };

      await SvmAgentKits.create(config1);
      await SvmAgentKits.create(config2);

      expect(Object.keys(SvmAgentKits.kits)).toHaveLength(2);
      expect(SvmAgentKits.kits['kit-1']).toBeDefined();
      expect(SvmAgentKits.kits['kit-2']).toBeDefined();
    });
  });

  describe('getAllCatchPhrasesWithAgent', () => {
    it('should return empty array when no kits exist', () => {
      const result = SvmAgentKits.getAllCatchPhrasesWithAgent();
      expect(result).toEqual([]);
    });

    it('should return catch phrases with agents', async () => {
      const config: ISvmAgentKit = {
        name: 'test-kit',
        tweet_catch_phrase: 'on SOON network',
        environments: {
          rpc_endpoint: 'https://api.mainnet-beta.solana.com',
          private_key: 'test-key',
        },
        from_env_file: false,
      };

      await SvmAgentKits.create(config);

      const result = SvmAgentKits.getAllCatchPhrasesWithAgent();

      expect(result).toHaveLength(1);
      expect(result[0]).toHaveProperty('phrase');
      expect(result[0]).toHaveProperty('agent');
      expect(result[0].phrase).toBe('on SOON network');
    });

    it('should return all catch phrases for multiple kits', async () => {
      const config1: ISvmAgentKit = {
        name: 'kit-1',
        tweet_catch_phrase: 'phrase 1',
        environments: {
          rpc_endpoint: 'https://api.mainnet-beta.solana.com',
          private_key: 'key-1',
        },
        from_env_file: false,
      };

      const config2: ISvmAgentKit = {
        name: 'kit-2',
        tweet_catch_phrase: 'phrase 2',
        environments: {
          rpc_endpoint: 'https://api.devnet.solana.com',
          private_key: 'key-2',
        },
        from_env_file: false,
      };

      await SvmAgentKits.create(config1);
      await SvmAgentKits.create(config2);

      const result = SvmAgentKits.getAllCatchPhrasesWithAgent();

      expect(result).toHaveLength(2);
      expect(result[0].phrase).toBe('phrase 1');
      expect(result[1].phrase).toBe('phrase 2');
    });
  });

  describe('getAgent', () => {
    it('should return null for non-existent kit', () => {
      const result = SvmAgentKits.getAgent('non-existent');
      expect(result).toBeNull();
    });

    it('should return agent for existing kit', async () => {
      const config: ISvmAgentKit = {
        name: 'test-kit',
        tweet_catch_phrase: 'test',
        environments: {
          rpc_endpoint: 'https://api.mainnet-beta.solana.com',
          private_key: 'test-key',
        },
        from_env_file: false,
      };

      await SvmAgentKits.create(config);

      const agent = SvmAgentKits.getAgent('test-kit');

      expect(agent).toBeDefined();
      expect(agent).not.toBeNull();
    });

    it('should return correct agent for specific kit name', async () => {
      const config1: ISvmAgentKit = {
        name: 'kit-1',
        tweet_catch_phrase: 'phrase 1',
        environments: {
          rpc_endpoint: 'https://api.mainnet-beta.solana.com',
          private_key: 'key-1',
        },
        from_env_file: false,
      };

      const config2: ISvmAgentKit = {
        name: 'kit-2',
        tweet_catch_phrase: 'phrase 2',
        environments: {
          rpc_endpoint: 'https://api.devnet.solana.com',
          private_key: 'key-2',
        },
        from_env_file: false,
      };

      await SvmAgentKits.create(config1);
      await SvmAgentKits.create(config2);

      const agent1 = SvmAgentKits.getAgent('kit-1');
      const agent2 = SvmAgentKits.getAgent('kit-2');

      expect(agent1).toBeDefined();
      expect(agent2).toBeDefined();
      expect(agent1).not.toBe(agent2);
    });
  });

  describe('getRaw', () => {
    it('should return null for non-existent kit', () => {
      const result = SvmAgentKits.getRaw('non-existent');
      expect(result).toBeNull();
    });

    it('should return raw config for existing kit', async () => {
      const config: ISvmAgentKit = {
        name: 'test-kit',
        tweet_catch_phrase: 'test phrase',
        environments: {
          rpc_endpoint: 'https://api.mainnet-beta.solana.com',
          private_key: 'test-key',
        },
        from_env_file: false,
      };

      await SvmAgentKits.create(config);

      const raw = SvmAgentKits.getRaw('test-kit');

      expect(raw).toEqual(config);
    });

    it('should return correct raw config for specific kit', async () => {
      const config1: ISvmAgentKit = {
        name: 'kit-1',
        tweet_catch_phrase: 'phrase 1',
        environments: {
          rpc_endpoint: 'https://api.mainnet-beta.solana.com',
          private_key: 'key-1',
        },
        from_env_file: false,
      };

      const config2: ISvmAgentKit = {
        name: 'kit-2',
        tweet_catch_phrase: 'phrase 2',
        environments: {
          rpc_endpoint: 'https://api.devnet.solana.com',
          private_key: 'key-2',
        },
        from_env_file: false,
      };

      await SvmAgentKits.create(config1);
      await SvmAgentKits.create(config2);

      const raw1 = SvmAgentKits.getRaw('kit-1');
      const raw2 = SvmAgentKits.getRaw('kit-2');

      expect(raw1).toEqual(config1);
      expect(raw2).toEqual(config2);
    });
  });

  describe('Integration tests', () => {
    it('should handle full lifecycle of a kit', async () => {
      const config: ISvmAgentKit = {
        name: 'lifecycle-kit',
        tweet_catch_phrase: 'test lifecycle',
        environments: {
          rpc_endpoint: 'https://api.mainnet-beta.solana.com',
          private_key: 'test-private-key',
        },
        from_env_file: false,
      };

      // Create
      await SvmAgentKits.create(config);
      expect(SvmAgentKits.kits['lifecycle-kit']).toBeDefined();

      // Get agent
      const agent = SvmAgentKits.getAgent('lifecycle-kit');
      expect(agent).toBeDefined();

      // Get raw
      const raw = SvmAgentKits.getRaw('lifecycle-kit');
      expect(raw).toEqual(config);

      // Get all phrases
      const phrases = SvmAgentKits.getAllCatchPhrasesWithAgent();
      expect(phrases).toHaveLength(1);
      expect(phrases[0].phrase).toBe('test lifecycle');
    });
  });
});

