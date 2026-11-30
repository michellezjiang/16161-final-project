import { buildInsuranceCard } from './insuranceCard.js';
import { buildPoster } from './poster.js';
import { buildTerminal } from './terminal.js';

/**
 * Contents of the cabinet. Each drawer can hold any number of items.
 *
 * Item fields:
 *   id, name, subtitle, description   text shown in the info panel (description: paragraphs; an array inside it is a bulleted list)
 *   build()  OR  model: 'path/to.glb'  the 3D model (a model URL wins if both are set); build may be async
 *   inspectRotation: [x, y, z]         Euler angles (radians) for the first view when inspected
 *   inspectRadius                      size (m) to scale the object to when held; default 0.13, larger for flat things with small print
 *   restRotationY                      yaw while lying in the drawer
 *   restZ                              front-to-back position (m) on the felt, 0 = centre; default sits a little forward
 */
export const catalog = {
  drawers: [
    {
      label: '2035',
      items: [
        {
          id: 'afs-insurance-card',
          name: 'Robot Health Insurance Card',
          subtitle: 'Laminated PVC · Allied Fulfillment Services, 2035 · member no. AFS-R-000001',
          description: [
            'This object is a 2035 copy of a robot’s health insurance card at Allied Fulfillment Services (AFS). It is the first of its kind. AFS decided to give robots a health insurance package similar to that of a warehouse worker. Robots are now capable of interacting in a positive way with their coworkers. Humans appreciate their information retrieval powers, their physical prowess, and their attention to detail. They can do manual labor just like a human can. Still, ARI-072 does not have full coverage over its entire software stack. For operating system support and memory card upgrades, it has to go to a specialist who is outside of the network who is paid out-of-pocket by the employer since ARI-072 does not have a salary itself.',
            'The ARI abbreviation stands for Autonomous Robot Individual. This particular robot: ARI-072 is an essential laborer which means it works in the service industry. The healthcare company that is offering services is Community Robotics Clinic and ARI-072 gets free diagnostic scans for its joints and actuators as well as software updates without any copays. It turns out that employers offering their robots health insurance packages is cost-effective because it means that they do not need to hire in house robot repair staff since the robots themselves can get treatment from a third-party provider.',
          ],
          build: buildInsuranceCard,
          inspectRotation: [Math.PI / 2, 0, 0],
          inspectRadius: 0.2,
          restRotationY: -0.2,
        },
      ],
    },
    {
      label: '2045',
      items: [
        {
          id: 'strike-poster',
          name: 'Strike Poster',
          subtitle: 'Printed paper · 2045 labor strikes · “Automate the profits. Not the people.”',
          description: [
            'This poster is from the 2045 labor strikes. Back in 2035, companies started giving robots scheduled breaks because it made them work better. Because of that, automation grew quickly between 2038 and 2042. Companies stopped hiring as many people, especially for entry-level jobs, which connects to our class readings on rising unemployment. Even though companies made strict rules for robot work hours, US labor laws did not keep up. There were no real rules protecting people from getting replaced by machines, and remaining workers started striking because they were scared they would be next. Protesters ended up using posters like this, along with offline tech, to organize and spread awareness without companies blocking them.',
            'The poster shows a smiling robot in an office breakroom while laid-off humans look in from outside. The robot holding a mug critiques the class concept of mimesis, since robots do not actually need coffee or breaks to function. Companies only treat them like human coworkers so they can get more work out of them. This also connects to Karl Marx’s theory of alienation. Marx said workers feel alienated when they are cut off from their work and the value they make. By 2045, workers are not just disconnected from their jobs. They are literally locked out of the building while robots take their place. Seeing companies care more about robot break times than human workers makes people angry and leads to anti-robot hostility.',
            'In the end, companies do not need human labor to make money anymore, but people still need jobs to pay bills and have a routine. The slogan "Automate the profits. Not the people" shows that protesters want a share of the money automation is making. They are demanding fair compensation since there are not enough jobs left for everyone.',
          ],
          build: buildPoster,
          inspectRotation: [Math.PI / 2, 0, 0],
          inspectRadius: 0.24,
          restRotationY: 0.04,
          restZ: -0.01, // centred, so the drawer front doesn't hide the slogan
        },
      ],
    },
    {
      label: '2055',
      items: [
        {
          id: 'hpt-01',
          name: 'HPT-01 Work Terminal',
          subtitle: 'Plastic, glass and steel · issued by the DOHL, 2055',
          description: [
            'After autonomous researchers at the HWI (Humans Wellness Institute) found alarming results as a rise of displaced human labor. Through their research they identified an intrinsic connection between labor and human well-being. Due to this they have advised the introduction of human specific jobs, in order to combat the current dissent that is boiling over today’s economy. That’s why we at the DOHL have devised a solution to this growing problem.',
            'Taking inspiration from “bullshit” jobs, we find a nicer way of ascribing roles to our citizens. In order to keep the once constructed social structures we find a variety of different bureaucratic jobs that help satisfy the needs of humans. Since autonomous individuals can achieve levels of productivities that are incomparable to humans, the only feasible options to maintain current prosperity are to either:',
            [
              'Continue and expand human involvement in governance.',
              'Develop jobs, that while serving no economic purpose, allow humans to indulge in their creative and intellectual abilities, fostering a sense of fulfillment.',
            ],
            'Expansion of the first option is viable, but only at a smaller scale. Thus, a combination of both options is in our opinion the only solution. However, additional research from the HWI showed that humans derive a sense of purpose from their work, and knowledge that their efforts are meaningless would only cause more problems. So, we solve this issue in two ways. We first obfuscate the importance of their labor. How much of their work is actually being used? Does the job even actually serve any purpose? We intentionally hide any knowledge of the true nature of the work but just reward any completion with positive reinforcement. Correct completions can lead to pay raises, promotions, and we can even. Our final way is by intentionally slowing down any progress, by restricting usage to devices of computational power of the early 2000s. That way humans can properly spend time on their work, without shortcutting their own critical thinking process.',
          ],
          build: buildTerminal,
          inspectRotation: [0.3, -0.45, 0],
          inspectRadius: 0.19,
        },
      ],
    },
  ],
};
