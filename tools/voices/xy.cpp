// Xiaoye's small door into RHVoice: a line of text in, samples and word times out.
#include <cstdlib>
#include <cstring>
#include <string>
#include <vector>
#include <emscripten.h>
#include "RHVoice.h"
extern "C" { double xy_range=1, xy_shift=0, xy_alpha=0, xy_air=0, xy_rough=0, xy_shake=0, xy_mean=0, xy_hush=0; }
static RHVoice_tts_engine E=0; static std::vector<short> S; static std::vector<int> W;
static int sr(int,void*){return 1;}
static int play(const short*s,unsigned n,void*){S.insert(S.end(),s,s+n);return 1;}
static int ws(unsigned p,unsigned l,void*){W.push_back(p);W.push_back(l);W.push_back((int)S.size());return 1;}
extern "C" {
EMSCRIPTEN_KEEPALIVE int xy_open(){ if(E) RHVoice_delete_tts_engine(E); RHVoice_init_params p; memset(&p,0,sizeof p); p.data_path="/d"; p.config_path="/c"; p.callbacks.set_sample_rate=sr; p.callbacks.play_speech=play; p.callbacks.word_starts=ws; E=RHVoice_new_tts_engine(&p); return E?(int)RHVoice_get_number_of_voices(E):-1; }
EMSCRIPTEN_KEEPALIVE int xy_say(const char*t,const char*voice,double rate,int ssml){ S.clear(); W.clear(); RHVoice_synth_params p; memset(&p,0,sizeof p); p.voice_profile=voice; p.relative_rate=rate; p.relative_pitch=1; p.relative_volume=1; p.flags=RHVoice_synth_flag_dont_clip_rate; RHVoice_message m=RHVoice_new_message(E,t,strlen(t),ssml?RHVoice_message_ssml:RHVoice_message_text,&p,0); if(!m) return -1; int r=RHVoice_speak(m); RHVoice_delete_message(m); return r?(int)S.size():-2; }
EMSCRIPTEN_KEEPALIVE short* xy_pcm(){return S.data();}
EMSCRIPTEN_KEEPALIVE int xy_words(){return (int)W.size()/3;}
EMSCRIPTEN_KEEPALIVE int* xy_word(){return W.data();}
EMSCRIPTEN_KEEPALIVE void xy_set(double range,double shift,double alpha,double air,double rough,double shake,double hush){xy_hush=hush;xy_range=range;xy_shift=shift;xy_alpha=alpha;xy_air=air;xy_rough=rough;xy_shake=shake;}
}
