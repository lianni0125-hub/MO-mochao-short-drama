const nonCharacterSpeakers=/^(?:系统音|系统提示|旁白|广播|广播音|导航|导航音|电视音|新闻播报|提示音|电话提示音|画外播报)$/;

export function extractScriptCharacterIdentifiers(script){
  return [...new Set(String(script||"").split(/\r?\n/).map(line=>line.trim().match(/^([^：:\n]{1,30}?)(?:\s+V\.O\.|\s+OS)?[：:]/)?.[1]?.trim()).filter(name=>name&&!nonCharacterSpeakers.test(name)))];
}
