import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.resolve(root, process.env.APP_DATA_DIR || "data");

export const config = {
  root,
  dataDir,
  dbPath: path.join(dataDir, "short-drama.db"),
  uploadsDir: path.join(dataDir, "uploads"),
  exportsDir: path.join(dataDir, "exports"),
  publicDir: path.join(root, "public"),
  networkProxyMode: process.env.NETWORK_PROXY_MODE || "auto",
  networkProxyUrl: process.env.NETWORK_PROXY_URL || "",
  port: Number(process.env.PORT || 6008),
  host: process.env.HOST || "0.0.0.0",
  llmProvider: process.env.LLM_PROVIDER === "qwen" ? "custom" : process.env.LLM_PROVIDER || (process.env.OPENAI_API_KEY ? "openai" : "mock"),
  openaiModel: process.env.LLM_PROVIDER === "sensenova" && process.env.OPENAI_MODEL === "sensenova-6.8-flash-lite"
    ? "deepseek-v4-flash"
    : process.env.OPENAI_MODEL || "gpt-5.4-mini",
  baseUrl: process.env.LLM_BASE_URL || "",
  embeddingProvider: process.env.EMBEDDING_PROVIDER || "custom",
  embeddingBaseUrl: process.env.EMBEDDING_BASE_URL || "",
  embeddingModel: process.env.EMBEDDING_MODEL || "",
  embeddingApiKey: process.env.EMBEDDING_API_KEY || "",
  embeddingGroupId: process.env.MINIMAX_EMBEDDING_GROUP_ID || "",
  imageProvider: process.env.IMAGE_PROVIDER || "minimax",
  imageBaseUrl: process.env.IMAGE_BASE_URL || "",
  imageModel: process.env.IMAGE_MODEL || "",
  imageProviderKeys: {
    minimax: process.env.MINIMAX_IMAGE_API_KEY || process.env.MINIMAX_API_KEY || "",
    baidu_qwen: process.env.BAIDU_QIANFAN_IMAGE_API_KEY || ""
  },
  embeddingProviderKeys: {
    openai:process.env.OPENAI_EMBEDDING_API_KEY||(process.env.EMBEDDING_PROVIDER==="openai"?process.env.EMBEDDING_API_KEY||"":""),
    google:process.env.GOOGLE_EMBEDDING_API_KEY||((process.env.EMBEDDING_PROVIDER==="google"||(process.env.MINIMAX_EMBEDDING_API_KEY&&process.env.EMBEDDING_API_KEY&&process.env.EMBEDDING_API_KEY!==process.env.MINIMAX_EMBEDDING_API_KEY))?process.env.EMBEDDING_API_KEY||"":""),
    minimax:process.env.MINIMAX_EMBEDDING_API_KEY||(process.env.EMBEDDING_PROVIDER==="minimax"?process.env.EMBEDDING_API_KEY||"":""),
    zhipu:process.env.ZHIPU_EMBEDDING_API_KEY||(process.env.EMBEDDING_PROVIDER==="zhipu"?process.env.EMBEDDING_API_KEY||"":""),
    qwen:process.env.QWEN_EMBEDDING_API_KEY||(process.env.EMBEDDING_PROVIDER==="qwen"?process.env.EMBEDDING_API_KEY||"":""),
    baidu:process.env.BAIDU_QIANFAN_EMBEDDING_API_KEY||(process.env.EMBEDDING_PROVIDER==="baidu"?process.env.EMBEDDING_API_KEY||"":""),
    custom:process.env.CUSTOM_EMBEDDING_API_KEY||(process.env.EMBEDDING_PROVIDER==="custom"?process.env.EMBEDDING_API_KEY||"":"")
  },
  providerKeys: {
    openai: process.env.OPENAI_API_KEY || "",
    minimax: process.env.MINIMAX_API_KEY || "",
    zhipu: process.env.ZHIPU_API_KEY || "",
    deepseek: process.env.DEEPSEEK_API_KEY || "",
    moonshot: process.env.MOONSHOT_API_KEY || "",
    baidu: process.env.BAIDU_QIANFAN_API_KEY || "",
    sensenova: process.env.SENSENOVA_API_KEY || "",
    tencent_tokenhub: process.env.TENCENT_TOKENHUB_API_KEY || "",
    tencent_tokenplan: process.env.TENCENT_TOKENHUB_API_KEY || "",
    aibh: process.env.AIBH_API_KEY || "",
    pinai: process.env.PINAI_API_KEY || "",
    geeknow: process.env.GEEKNOW_API_KEY || "",
    custom: process.env.CUSTOM_API_KEY || (process.env.LLM_PROVIDER === "qwen" ? process.env.DASHSCOPE_API_KEY || "" : "")
  }
};

export const providerDefaults = {
  openai: { label:"OpenAI", baseUrl:"https://api.openai.com/v1", model:"gpt-5.4-mini", protocol:"responses" },
  minimax: { label:"MiniMax（中国区）", baseUrl:"https://api.minimaxi.com/v1", model:"MiniMax-M2.7", protocol:"chat_completions" },
  zhipu: { label:"智谱 GLM", baseUrl:"https://open.bigmodel.cn/api/paas/v4", model:"glm-5.2", protocol:"chat_completions" },
  deepseek: { label:"DeepSeek", baseUrl:"https://api.deepseek.com", model:"deepseek-v4-flash", protocol:"chat_completions" },
  moonshot: { label:"Kimi / 月之暗面", baseUrl:"https://api.moonshot.cn/v1", model:"kimi-k2.6", protocol:"chat_completions" },
  baidu: { label:"百度千帆", baseUrl:"https://qianfan.baidubce.com/v2", model:"ernie-5.0", protocol:"chat_completions" },
  sensenova: { label:"商汤日日新", baseUrl:"https://token.sensenova.cn/v1", model:"deepseek-v4-flash", protocol:"chat_completions", models:[
    {id:"deepseek-v4-flash",label:"DeepSeek V4 Flash（推荐）"},
    {id:"deepseek-v4-pro",label:"DeepSeek V4 Pro"},
    {id:"glm-5.2",label:"GLM-5.2"},
    {id:"kimi-k3",label:"Kimi K3"}
  ] },
  tencent_tokenhub: { label:"腾讯云 TokenHub", baseUrl:"https://tokenhub.tencentmaas.com/v1", model:"glm-5.3", protocol:"chat_completions" },
  tencent_tokenplan: { label:"腾讯云 Token Plan", baseUrl:"https://tokenhub.tencentmaas.com/plan/v3", model:"glm-5.3", protocol:"chat_completions" },
  aibh: { label:"AI博汇", baseUrl:"https://api.aibh.site/v1", model:"", protocol:"chat_completions" },
  pinai: { label:"PinAI", baseUrl:"https://api.pinai.cn/v1", model:"", protocol:"chat_completions" },
  geeknow: { label:"GeekNow", baseUrl:"https://geeknow.ai/v1", model:"", protocol:"chat_completions" },
  custom: { label:"其他 OpenAI-compatible API", baseUrl:"", model:"", protocol:"chat_completions" },
  mock: { label:"离线界面演示", baseUrl:"", model:"local-demo", protocol:"mock" }
};

export const embeddingProviderDefaults = {
  openai: {label:"OpenAI Embedding",baseUrl:"https://api.openai.com/v1",model:"text-embedding-3-small"},
  google: {label:"Google Gemini Embedding",baseUrl:"https://generativelanguage.googleapis.com/v1beta",model:"gemini-embedding-001",protocol:"gemini"},
  minimax: {label:"MiniMax Embedding（embo-01）",baseUrl:"https://api.minimaxi.com/v1",model:"embo-01",protocol:"minimax"},
  zhipu: {label:"智谱 Embedding",baseUrl:"https://open.bigmodel.cn/api/paas/v4",model:"embedding-3"},
  qwen: {label:"通义千问 Embedding",baseUrl:"https://dashscope.aliyuncs.com/compatible-mode/v1",model:"text-embedding-v4"},
  baidu: {label:"百度千帆 Embedding",baseUrl:"https://qianfan.baidubce.com/v2",model:"bge-large-zh"},
  custom: {label:"其他 OpenAI-compatible Embedding",baseUrl:"",model:""},
  mock: {label:"离线向量测试",baseUrl:"",model:"local-embedding"}
};

export const imageProviderDefaults = {
  minimax: {label:"MiniMax 生图",baseUrl:"https://api.minimaxi.com/v1",model:"image-01",protocol:"minimax"},
  baidu_qwen: {label:"百度千帆 · 千问生图",baseUrl:"https://qianfan.baidubce.com/v2",model:"qwen-image",protocol:"openai_images"}
};

export function activeProvider() {
  const preset = providerDefaults[config.llmProvider] || providerDefaults.custom;
  return { ...preset, id:config.llmProvider, baseUrl:config.baseUrl || preset.baseUrl, model:config.openaiModel || preset.model, apiKey:config.providerKeys[config.llmProvider] || "" };
}

export function activeEmbeddingProvider(){
  const preset=embeddingProviderDefaults[config.embeddingProvider]||embeddingProviderDefaults.custom;
  return {...preset,id:config.embeddingProvider,baseUrl:config.embeddingBaseUrl||preset.baseUrl,model:config.embeddingModel||preset.model,apiKey:config.embeddingProviderKeys?.[config.embeddingProvider]||"",groupId:config.embeddingProvider==="minimax"?config.embeddingGroupId||"":""};
}

export function activeImageProvider(){
  const preset=imageProviderDefaults[config.imageProvider]||imageProviderDefaults.minimax;
  return {...preset,id:config.imageProvider,baseUrl:config.imageBaseUrl||preset.baseUrl,model:config.imageModel||preset.model,apiKey:config.imageProviderKeys?.[config.imageProvider]||""};
}
