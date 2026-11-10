import type { Block } from '@nxt/blocks';
import { mark } from './i18n';

/** Practical tips per block kind, shown in Little Help under the block's description. */
export const BLOCK_TIPS: Partial<Record<Block['kind'], string[]>> = {
  move: [
    mark('Steering 0 drives straight; 100 or −100 spins on the spot; 50 turns around one wheel.'),
    mark('Use Tools → Distance and turn calculator to find the degrees for a distance or a turn.'),
    mark('"Unlimited" keeps driving while the next blocks run: follow it with a Wait.'),
  ],
  motor: [
    mark('Use Motor for one motor (an arm, a gripper); use Move to drive with two.'),
    mark('Untick Wait to start the motor and carry on with the next block straight away.'),
  ],
  sound: [
    mark('Turn Wait off to keep driving while the sound plays.'),
    mark('Sound files come from the brick: make your own with Tools → Sound recorder.'),
  ],
  display: [
    mark('The screen is 100 × 64 pixels; text lines 1–8 are 8 pixels high.'),
    mark('Draw your own pictures with Tools → Picture editor, or turn a GIF into an animation.'),
    mark('Without a Wait after it, a program that ends right away goes back to the brick menu.'),
  ],
  wait: [
    mark('Waits block only their own beam; a parallel beam keeps running.'),
    mark('Use Tools → Calibrate sensor to set a light or sound threshold from real readings.'),
  ],
  loop: [
    mark(
      'A Loop runs the blocks inside it again and again: forever, a number of times, or until something happens.',
    ),
    mark('Show the counter plug to wire the pass number into other blocks.'),
  ],
  switch: [
    mark('A Switch picks one of two beams, depending on a sensor or a wired value.'),
    mark('Put it inside a Loop to keep checking, for example to follow a line.'),
  ],
  stop: [mark('Stops the whole program, including parallel beams, and turns the motors off.')],
  resetRotation: [mark('Sets a motor’s rotation counter back to 0, for measuring a new distance.')],
  resetTimer: [mark('Starts a timer again from 0; read it with a Timer sensor or Wait.')],
  colorLamp: [mark('Lights the colour sensor’s lamp red, green or blue; off saves battery.')],
  variable: [
    mark('Variables keep a number, logic value or text while the program runs.'),
    mark('Set them in one place and read them in another, even on another beam.'),
  ],
  math: [mark('Wire numbers into A and B; the result comes out of the hub.')],
  compare: [mark('Gives a yes/no that a Switch or Loop can use.')],
  logic: [mark('Combine yes/no values: And, Or, Xor, Not.')],
  range: [mark('Checks whether a value lies between Low and High (or outside them).')],
  random: [mark('Gives a whole number between Min and Max each time the block runs.')],
  numberToText: [mark('Turn a number into text to show it with a Display block.')],
  text: [mark('Joins up to three pieces of text, for example "Distance: " and a number.')],
  file: [mark('Files are kept on the brick: read them back later, or see them in Tools → Files.')],
  sendMessage: [
    mark(
      'Bricks must be paired first (Bluetooth menu on the brick). The master sends on connection 1–3, a slave on 0.',
    ),
    mark('Try two bricks in the simulator: Bluetooth messages → Second brick.'),
  ],
  receiveMessage: [mark('Messages wait in the mailbox (1–10) until read; up to five are kept.')],
  sensor: [mark('Reads a sensor without waiting; wire the value or the yes/no into other blocks.')],
  myBlock: [mark('Double-click to open it. Edit a My Block once and every copy changes.')],
};
