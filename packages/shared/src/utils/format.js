export function formatPower(value, unit = 'W') {
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)} k${unit}`;
  }
  return `${value.toFixed(1)} ${unit}`;
}

export function formatEnergy(value, unit = 'kWh') {
  if (value >= 1000) {
    return `${(value / 1000).toFixed(2)} M${unit}`;
  }
  return `${value.toFixed(2)} ${unit}`;
}

export function formatTemperature(value, unit = '°C') {
  return `${value.toFixed(1)}${unit}`;
}

export function formatPercentage(value) {
  return `${value}%`;
}
