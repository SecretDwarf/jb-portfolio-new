export const arcadePrecipitation=backdrop=>backdrop==='lake'?'snow':'rain';
export const stopWeatherLabel=backdrop=>arcadePrecipitation(backdrop)==='snow'?'Stop snow':'Stop rain';
