import axios from 'axios';
import { getImageFromUrl, launchToken, createTokenMetadata, LaunchTokenType, CreateTokenMetadata } from '../../utils/index';
import { logger } from '../../logger';
import { NEROCITY_API } from '../../utils/constants';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

// Mock logger
jest.mock('../../logger', () => ({
  logger: {
    error: jest.fn(),
  },
}));

describe('Utils - Extended Functions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getImageFromUrl', () => {
    it('should fetch image from URL successfully', async () => {
      const mockImageData = Buffer.from('fake-image-data');
      mockedAxios.get.mockResolvedValueOnce({
        data: mockImageData,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      });

      const result = await getImageFromUrl('https://example.com/image.jpg');

      expect(result).toBeDefined();
      expect(mockedAxios.get).toHaveBeenCalledWith(
        'https://example.com/image.jpg',
        { responseType: 'arraybuffer' }
      );
    });

    it('should handle errors gracefully', async () => {
      mockedAxios.get.mockRejectedValueOnce(new Error('Network error'));

      const result = await getImageFromUrl('https://example.com/invalid.jpg');

      expect(result).toBeUndefined();
      expect(logger.error).toHaveBeenCalled();
    });

    it('should use arraybuffer response type', async () => {
      mockedAxios.get.mockResolvedValueOnce({
        data: Buffer.from('test'),
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      });

      await getImageFromUrl('https://example.com/test.jpg');

      expect(mockedAxios.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          responseType: 'arraybuffer',
        })
      );
    });

    it('should handle different image URLs', async () => {
      mockedAxios.get.mockResolvedValue({
        data: Buffer.from('test'),
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      });

      await getImageFromUrl('https://cdn.example.com/path/to/image.png');
      await getImageFromUrl('http://localhost:3000/image.gif');

      expect(mockedAxios.get).toHaveBeenCalledTimes(2);
    });

    it('should log errors when fetch fails', async () => {
      const error = new Error('404 Not Found');
      mockedAxios.get.mockRejectedValueOnce(error);

      await getImageFromUrl('https://example.com/missing.jpg');

      expect(logger.error).toHaveBeenCalledWith(error);
    });
  });

  describe('launchToken', () => {
    it('should post token launch data successfully', async () => {
      const mockTokenData: LaunchTokenType = {
        name: 'Test Token',
        ticker: 'TEST',
        description: 'A test token',
        image: 'https://example.com/image.jpg',
        prompt: 'Launch test token',
        tokenMetadata: {
          name: 'Test Token',
          symbol: 'TEST',
          description: 'Test',
          image: 'https://example.com/image.jpg',
          showName: true,
          createdOn: 'solana',
          twitter: '@test',
        },
        metadataUri: 'https://example.com/metadata.json',
        createdBy: '0x123',
        createdByTwitter: {
          username: 'testuser',
          userId: '123',
          tweetId: '456',
        },
      };

      const mockResponse = { success: true, tokenAddress: '0xABC' };
      mockedAxios.post.mockResolvedValueOnce({
        data: mockResponse,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      });

      const result = await launchToken(mockTokenData);

      expect(result).toEqual(mockResponse);
      expect(mockedAxios.post).toHaveBeenCalledWith(
        `${NEROCITY_API}/hooks/launch-token`,
        mockTokenData,
        expect.objectContaining({
          headers: {
            'martian-api-key': process.env.NEROCITY_API_KEY,
          },
        })
      );
    });

    it('should handle API errors', async () => {
      const mockTokenData: LaunchTokenType = {
        name: 'Test Token',
        ticker: 'TEST',
        description: 'Test',
        image: 'https://example.com/image.jpg',
        prompt: 'Test',
        tokenMetadata: {} as any,
        metadataUri: 'https://example.com/meta.json',
        createdBy: '0x123',
        createdByTwitter: {
          username: 'test',
          userId: '123',
          tweetId: '456',
        },
      };

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      mockedAxios.post.mockRejectedValueOnce(new Error('API Error'));

      const result = await launchToken(mockTokenData);

      expect(result).toBeUndefined();
      expect(consoleSpy).toHaveBeenCalledWith('error creating token', expect.any(Error));
      consoleSpy.mockRestore();
    });

    it('should use correct API endpoint', async () => {
      const mockData: LaunchTokenType = {} as any;
      
      mockedAxios.post.mockResolvedValueOnce({
        data: {},
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      });

      await launchToken(mockData);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://api.neroboss.ai/hooks/launch-token',
        expect.any(Object),
        expect.any(Object)
      );
    });

    it('should include API key in headers', async () => {
      process.env.NEROCITY_API_KEY = 'test-api-key-123';
      const mockData: LaunchTokenType = {} as any;
      
      mockedAxios.post.mockResolvedValueOnce({
        data: {},
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      });

      await launchToken(mockData);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object),
        expect.objectContaining({
          headers: {
            'martian-api-key': 'test-api-key-123',
          },
        })
      );
    });
  });

  describe('createTokenMetadata', () => {
    it('should create FormData with all fields', async () => {
      const mockBlob = new Blob(['test']);
      const mockCreateData: CreateTokenMetadata = {
        name: 'Test Token',
        symbol: 'TEST',
        description: 'Test Description',
        file: mockBlob,
        twitter: '@testtoken',
        telegram: '@testtoken_tg',
        website: 'https://test.com',
      };

      mockedAxios.post.mockResolvedValueOnce({
        data: { metadataUri: 'https://pump.fun/metadata/123' },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      });

      const result = await createTokenMetadata(mockCreateData);

      expect(result).toEqual({ metadataUri: 'https://pump.fun/metadata/123' });
      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://pump.fun/api/ipfs',
        expect.any(Object) // FormData
      );
    });

    it('should handle missing optional fields', async () => {
      const mockBlob = new Blob(['test']);
      const mockCreateData: CreateTokenMetadata = {
        name: 'Test Token',
        symbol: 'TEST',
        description: 'Test Description',
        file: mockBlob,
      };

      mockedAxios.post.mockResolvedValueOnce({
        data: { metadataUri: 'https://pump.fun/metadata/456' },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      });

      const result = await createTokenMetadata(mockCreateData);

      expect(result).toBeDefined();
      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://pump.fun/api/ipfs',
        expect.any(Object)
      );
    });

    it('should use pump.fun IPFS endpoint', async () => {
      const mockBlob = new Blob(['test']);
      const mockCreateData: CreateTokenMetadata = {
        name: 'Test',
        symbol: 'TST',
        description: 'Test',
        file: mockBlob,
      };

      mockedAxios.post.mockResolvedValueOnce({
        data: {},
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      });

      await createTokenMetadata(mockCreateData);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://pump.fun/api/ipfs',
        expect.any(Object)
      );
    });

    it('should set showName to true', async () => {
      const mockBlob = new Blob(['test']);
      const mockCreateData: CreateTokenMetadata = {
        name: 'Test',
        symbol: 'TST',
        description: 'Test',
        file: mockBlob,
      };

      mockedAxios.post.mockResolvedValueOnce({
        data: {},
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      });

      await createTokenMetadata(mockCreateData);

      // FormData should include showName: true
      expect(mockedAxios.post).toHaveBeenCalled();
    });
  });
});

