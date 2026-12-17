import {test} from 'node:test';
import assert from 'node:assert/strict';
import {arcadePrecipitation,stopWeatherLabel} from '../src/components/arcadeWeather.mjs';
test('replays use snow on Alpine Lake and keep the original rain in Forest',()=>{
 assert.equal(arcadePrecipitation('lake'),'snow');
 assert.equal(stopWeatherLabel('lake'),'Stop snow');
 assert.equal(arcadePrecipitation('forest'),'rain');
 assert.equal(stopWeatherLabel('forest'),'Stop rain');
});
