import type { StageProps } from '../../lib/types';
import {
  Stage01ColorTrap,
  Stage02RunawayButton,
  Stage03SizeMatters,
  Stage04StopAt67,
  Stage05CircleAudit,
  Stage06TermsOfService,
  Stage07HoldStill,
  Stage08OddOneOut,
  Stage09CursedKeyboard,
  Stage10RedButton,
  Stage11GravityVolume,
  Stage12ShufflingCode,
  Stage13QuickMath,
  Stage14FakeGraduation,
} from './World1Stages';
import {
  Stage15ShrinkingTarget,
  Stage16ReactionFakeout,
  Stage17InvertedSlider,
  Stage18MosquitoSlap,
  Stage19SevenTaps,
  Stage20CornerHit,
  Stage21IceLock,
  Stage22BatteryPanic,
  Stage23SeesawBalance,
  Stage24BlinkingTile,
  Stage25SafeDial,
  Stage26WhackALag,
  Stage27SpeedLimit,
  Stage28ToastCatcher,
} from './World2Stages';
import {
  Stage29ThreeLiars,
  Stage30SequenceDistraction,
  Stage31MemoryFlip,
  Stage32RomanTrap,
  Stage33BorderStroop,
  Stage34Alphabetical,
  Stage35ClockAngle,
  Stage36MirrorWord,
  Stage37ShufflingAnswer,
  Stage38SecretDoor,
  Stage39CalendarLie,
  Stage40KnightJump,
  Stage41ColorMixer,
  Stage42SilentRhythm,
} from './World3Stages';
import {
  Stage43CancelSub,
  Stage44CookieBanner,
  Stage45Captcha,
  Stage46FakeAds,
  Stage47AutofillLiar,
  Stage48PasswordHell,
  Stage49WifiCatcher,
  Stage50StuckZipper,
  Stage51FakeUpdate,
  Stage52RatingTrap,
  Stage53BrokenCalc,
  Stage54Autocorrect,
  Stage55TabHoarder,
  Stage56InfiniteDropdown,
} from './World4Stages';
import {
  Stage57TripleStroop,
  Stage58InvisibleSonar,
  Stage59ReverseSimon,
  Stage60DualThumb,
  Stage61Blitz,
  Stage62Schrodinger,
  Stage63ClockStop,
  Stage64EgoCheck,
  Stage65FinalVault,
  Stage66CreditsEscape,
  Stage67FinalBoss,
} from './World5Stages';

export function StageRouter(props: StageProps) {
  switch (props.levelId) {
    case 1: return <Stage01ColorTrap {...props} />;
    case 2: return <Stage02RunawayButton {...props} />;
    case 3: return <Stage03SizeMatters {...props} />;
    case 4: return <Stage04StopAt67 {...props} />;
    case 5: return <Stage05CircleAudit {...props} />;
    case 6: return <Stage06TermsOfService {...props} />;
    case 7: return <Stage07HoldStill {...props} />;
    case 8: return <Stage08OddOneOut {...props} />;
    case 9: return <Stage09CursedKeyboard {...props} />;
    case 10: return <Stage10RedButton {...props} />;
    case 11: return <Stage11GravityVolume {...props} />;
    case 12: return <Stage12ShufflingCode {...props} />;
    case 13: return <Stage13QuickMath {...props} />;
    case 14: return <Stage14FakeGraduation {...props} />;
    case 15: return <Stage15ShrinkingTarget {...props} />;
    case 16: return <Stage16ReactionFakeout {...props} />;
    case 17: return <Stage17InvertedSlider {...props} />;
    case 18: return <Stage18MosquitoSlap {...props} />;
    case 19: return <Stage19SevenTaps {...props} />;
    case 20: return <Stage20CornerHit {...props} />;
    case 21: return <Stage21IceLock {...props} />;
    case 22: return <Stage22BatteryPanic {...props} />;
    case 23: return <Stage23SeesawBalance {...props} />;
    case 24: return <Stage24BlinkingTile {...props} />;
    case 25: return <Stage25SafeDial {...props} />;
    case 26: return <Stage26WhackALag {...props} />;
    case 27: return <Stage27SpeedLimit {...props} />;
    case 28: return <Stage28ToastCatcher {...props} />;
    case 29: return <Stage29ThreeLiars {...props} />;
    case 30: return <Stage30SequenceDistraction {...props} />;
    case 31: return <Stage31MemoryFlip {...props} />;
    case 32: return <Stage32RomanTrap {...props} />;
    case 33: return <Stage33BorderStroop {...props} />;
    case 34: return <Stage34Alphabetical {...props} />;
    case 35: return <Stage35ClockAngle {...props} />;
    case 36: return <Stage36MirrorWord {...props} />;
    case 37: return <Stage37ShufflingAnswer {...props} />;
    case 38: return <Stage38SecretDoor {...props} />;
    case 39: return <Stage39CalendarLie {...props} />;
    case 40: return <Stage40KnightJump {...props} />;
    case 41: return <Stage41ColorMixer {...props} />;
    case 42: return <Stage42SilentRhythm {...props} />;
    case 43: return <Stage43CancelSub {...props} />;
    case 44: return <Stage44CookieBanner {...props} />;
    case 45: return <Stage45Captcha {...props} />;
    case 46: return <Stage46FakeAds {...props} />;
    case 47: return <Stage47AutofillLiar {...props} />;
    case 48: return <Stage48PasswordHell {...props} />;
    case 49: return <Stage49WifiCatcher {...props} />;
    case 50: return <Stage50StuckZipper {...props} />;
    case 51: return <Stage51FakeUpdate {...props} />;
    case 52: return <Stage52RatingTrap {...props} />;
    case 53: return <Stage53BrokenCalc {...props} />;
    case 54: return <Stage54Autocorrect {...props} />;
    case 55: return <Stage55TabHoarder {...props} />;
    case 56: return <Stage56InfiniteDropdown {...props} />;
    case 57: return <Stage57TripleStroop {...props} />;
    case 58: return <Stage58InvisibleSonar {...props} />;
    case 59: return <Stage59ReverseSimon {...props} />;
    case 60: return <Stage60DualThumb {...props} />;
    case 61: return <Stage61Blitz {...props} />;
    case 62: return <Stage62Schrodinger {...props} />;
    case 63: return <Stage63ClockStop {...props} />;
    case 64: return <Stage64EgoCheck {...props} />;
    case 65: return <Stage65FinalVault {...props} />;
    case 66: return <Stage66CreditsEscape {...props} />;
    case 67: return <Stage67FinalBoss {...props} />;
    default: return <Stage01ColorTrap {...props} />;
  }
}
