/** Short names for the types that openapi.json defines. */
import type { operations } from './schema';

type Ok<Name extends keyof operations> = operations[Name]['responses'] extends {
  200: { content: { 'application/json': infer Body } };
}
  ? Body
  : never;
type Body<Name extends 'identify' | 'preview' | 'getGraph'> =
  operations[Name]['requestBody']['content']['application/json'];

export type Content = Ok<'getContent'>;
export type Language = Content['language'];
export type Stage = Content['stages'][number]['id'];
export type Question = Content['questions'][number];
export type RuleOutTest = Content['tests'][number];
export type Choice = Question['choices'][number];
export type Action = Content['actions'][number];
export type Species = Content['species'][number];
export type Danger = Species['danger'];
export type Mixup = Content['mixups'][number];
export type MixupDanger = Mixup['danger'];
export type Advice = Content['advice'][number];
export type Practice = Content['practice'][number];
export type EmergencyContact = Content['emergency'][number];
export type Source = Action['sources'][number];

export type Media = Ok<'getMedia'>;
export type Photo = Media['photos'][string];
export type PhotoAngle = NonNullable<Photo['angle']>;

export type Identification = Ok<'identify'>;
export type Candidate = Identification['candidates'][number];
export type Lookalike = Identification['lookalikes'][number];
export type MixupMatch = Identification['mixups'][number];
export type Warning = Identification['warnings'][number];
export type StepRef = Identification['next'];
export type Preview = Ok<'preview'>;
export type Graph = Ok<'getGraph'>;
export type GraphNode = Graph['nodes'][number];
export type Deviation = GraphNode['deviations'][number];
export type Recheck = Graph['recheck'][number];

export type Answers = Record<string, string>;
/** Everything the API needs to know about the person's mushroom. It keeps nothing, so each request sends it all. */
export type SessionInput = Required<Body<'identify'>>;
export type PreviewInput = SessionInput & Pick<Body<'preview'>, 'stepId' | 'choice'>;
/** What the server has to download, with its size. */
export type OfflineManifest = Ok<'getOffline'>;
