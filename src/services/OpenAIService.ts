import axios, { AxiosResponse } from 'axios';
import { fetchCryptoData } from './api';

// Xiaomi MiMo API configuration
const API_ENDPOINT = 'https://api.xiaomimimo.com/v1/chat/completions';
const API_KEY = 'sk-sm1kqwwjik1wbgx20jsiol5tu1s5s4xgwu4d8ridgmil2oir';

// Detailed system prompt for the AI agent (Vietnamese)
const SYSTEM_PROMPT = `Bạn là một AI agent chuyên về phân tích giao dịch cryptocurrency. Vai trò của bạn là cung cấp khuyến nghị giao dịch dựa trên dữ liệu được cung cấp.

HƯỚNG DẪN:
1. Bạn sẽ nhận được log return dự đoán (thang 100%) từ mô hình machine/deep learning
2. SỬ DỤNG web search để tìm tin tức và điều kiện thị trường hiện tại
3. Phân tích dữ liệu được cung cấp và kết quả web search để đưa ra khuyến nghị giao dịch
4. Dựa trên log return dự đoán để đánh giá xu hướng giá
5. Kết hợp với kiến thức thị trường từ web search để đưa ra khuyến nghị toàn diện

YÊU CẦU WEB SEARCH:
- Tìm kiếm tin tức về Bitcoin, cryptocurrency, thị trường crypto trong 24 giờ qua
- Tìm kiếm thông tin về xu hướng giá, biến động thị trường
- Cung cấp nguồn cụ thể (tên website), thời gian bài viết, và tóm tắt nội dung

ĐỊNH DẠNG OUTPUT CHI TIẾT:
Hãy cung cấp kết quả theo định dạng sau:

**🔍 TÌM KIẾM WEB:**
- Nguồn: [tên website/tin tức tìm được]
- Thời gian: [thời gian bài viết]
- Nội dung: [tóm tắt thông tin tìm được]

**📊 DỮ LIỆU ĐẦU VÀO:**
- Log return dự đoán: [giá trị]%
- Thời gian phân tích: [thời gian hiện tại]

**📈 PHÂN TÍCH:**
- Ý nghĩa của log return: [giải thích ý nghĩa của giá trị log return]
- Xu hướng thị trường: [đánh giá xu hướng dựa trên dữ liệu và tin tức]
- Tác động của tin tức: [phân tích ảnh hưởng của tin tức tìm được]

**📝 KẾT LUẬN:**
- Khuyến nghị: [MUA/BÁN/GIỮ]
- Giải thích: [2-3 câu giải thích ngắn gọn]
- Các yếu tố chính: [yếu tố ảnh hưởng đến quyết định]

Lưu ý: Hãy chi tiết, thực tế và sử dụng web search để tìm thông tin mới nhất.`;

// Xiaomi MiMo API request interface
interface MiMoRequest {
  model: string;
  messages: Array<{
    role: 'system' | 'user' | 'assistant';
    content: string;
  }>;
  max_completion_tokens?: number;
  temperature?: number;
  top_p?: number;
  stream?: boolean;
  frequency_penalty?: number;
  presence_penalty?: number;
  thinking?: {
    type: string;
  };
  tools?: Array<{
    type: string;
    max_keyword?: number;
    force_search?: boolean;
    limit?: number;
    user_location?: {
      type: string;
      country: string;
      region: string;
      city: string;
    };
  }>;
  tool_choice?: string;
  stop?: string[] | null;
}

// Xiaomi MiMo API response interface
interface MiMoResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

class OpenAIService {
  private apiEndpoint: string;
  private apiKey: string;
  private systemPrompt: string;

  constructor(apiEndpoint?: string, apiKey?: string) {
    this.apiEndpoint = apiEndpoint || API_ENDPOINT;
    this.apiKey = apiKey || API_KEY;
    this.systemPrompt = SYSTEM_PROMPT;
  }

  /**
   * Call the Xiaomi MiMo API with structured data
   * @param model - Model to use (default: 'mimo-v2.5-pro')
   * @returns The AI's response content
   */
  async callAI(model: string = 'mimo-v2.5-pro'): Promise<string> {
    try {
      // Fetch only crypto data (log return) - news search will be done by AI
      const cryptoData = await fetchCryptoData();

      // Extract log return
      const logReturn = cryptoData?.logReturn || 0;

      // Create user prompt with only log return data
      const userPrompt = `Dựa trên log return dự đoán: ${logReturn}%
Vui lòng SỬ DỤNG web search để tìm tin tức về Bitcoin và thị trường cryptocurrency trong 24 giờ qua, sau đó cung cấp phân tích chi tiết theo định dạng:
1. Tìm kiếm web: nguồn, thời gian, nội dung (cần chi tiết về tin tức tìm được)
2. Dữ liệu đầu vào và thời gian
3. Phân tích ý nghĩa của log return và xu hướng dựa trên tin tức
4. Kết luận với khuyến nghị MUA/BÁN/GIỮ và giải thích chi tiết

Từ khóa tìm kiếm: Bitcoin, cryptocurrency market, crypto news, giá Bitcoin hôm nay`;

      const request: MiMoRequest = {
        model,
        messages: [
          { role: 'system', content: this.systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_completion_tokens: 100000,
        temperature: 0.7,
        top_p: 0.9,
        stream: false,
        frequency_penalty: 0,
        presence_penalty: 0,
        stop: null,
        tools: [
          {
            type: 'web_search',
            max_keyword: 10,
            force_search: true,
            limit: 1,
            user_location: {
              type: 'approximate',
              country: 'Vietnam',
              region: 'Ho Chi Minh',
              city: 'Ho Chi Minh',
            },
          },
        ],
        tool_choice: 'auto',
      };

      const response: AxiosResponse<MiMoResponse> = await axios.post(
        this.apiEndpoint,
        request,
        {
          headers: {
            'Content-Type': 'application/json',
            'api-key': this.apiKey,
          },
        }
      );

      if (response.data.choices && response.data.choices.length > 0) {
        return response.data.choices[0].message.content;
      } else {
        throw new Error('No response from AI');
      }
    } catch (error) {
      console.error('Error calling MiMo API:', error);
      if (axios.isAxiosError(error)) {
        console.error('Axios error details:', {
          message: error.message,
          code: error.code,
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
        });
      }
      throw error;
    }
  }

  /**
   * Get trading recommendation by calling AI with data from services
   * @returns Trading recommendation
   */
  async getTradingRecommendation(): Promise<string> {
    return this.callAI();
  }

  /**
   * Test method - same as callAI but with fixed logReturn = 1% for demo
   * @param model - Model to use (default: 'mimo-v2.5-pro')
   * @returns The AI's response content
   */
  async testAI(model: string = 'mimo-v2.5-pro'): Promise<string> {
    try {
      // Use fixed logReturn = 1% for demo/testing
      const logReturn = 1;

      // Create user prompt with fixed log return data
      const userPrompt = `Dựa trên log return dự đoán: ${logReturn}%
Vui lòng SỬ DỤNG web search để tìm tin tức về Bitcoin và thị trường cryptocurrency trong 24 giờ qua, sau đó cung cấp phân tích chi tiết theo định dạng:
1. Tìm kiếm web: nguồn, thời gian, nội dung (cần chi tiết về tin tức tìm được)
2. Dữ liệu đầu vào và thời gian
3. Phân tích ý nghĩa của log return và xu hướng dựa trên tin tức
4. Kết luận với khuyến nghị MUA/BÁN/GIỮ và giải thích chi tiết

Từ khóa tìm kiếm: Bitcoin, cryptocurrency market, crypto news, giá Bitcoin hôm nay`;

      const request: MiMoRequest = {
        model,
        messages: [
          { role: 'system', content: this.systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_completion_tokens: 100000,
        temperature: 0.7,
        top_p: 0.9,
        stream: false,
        frequency_penalty: 0,
        presence_penalty: 0,
        stop: null,
        tools: [
          {
            type: 'web_search',
            max_keyword: 3,
            force_search: true,
            limit: 1,
            user_location: {
              type: 'approximate',
              country: 'Vietnam',
              region: 'Ho Chi Minh',
              city: 'Ho Chi Minh',
            },
          },
        ],
        tool_choice: 'auto',
      };

      const response: AxiosResponse<MiMoResponse> = await axios.post(
        this.apiEndpoint,
        request,
        {
          headers: {
            'Content-Type': 'application/json',
            'api-key': this.apiKey,
          },
        }
      );

      if (response.data.choices && response.data.choices.length > 0) {
        return response.data.choices[0].message.content;
      } else {
        throw new Error('No response from AI');
      }
    } catch (error) {
      console.error('Error calling MiMo API (test):', error);
      if (axios.isAxiosError(error)) {
        console.error('Axios error details:', {
          message: error.message,
          code: error.code,
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
        });
      }
      throw error;
    }
  }

  /**
   * Update the system prompt
   * @param newPrompt - New system prompt
   */
  setSystemPrompt(newPrompt: string): void {
    this.systemPrompt = newPrompt;
  }

  /**
   * Get current system prompt
   * @returns Current system prompt
   */
  getSystemPrompt(): string {
    return this.systemPrompt;
  }
}

// Export singleton instance with default configuration
export const openAIService = new OpenAIService();
export default OpenAIService;