import { Details, EmptyState, Grid, Item, QueryView, Rating, Screen, StatCard, StatGrid, StatusBadge, Text } from '../components/ui';
import { formatDate } from '../lib/format';
import { useApi } from '../lib/queries';

const RATINGS = [['Technical skills', 'technical_skills_rating'], ['Communication', 'communication_rating'], ['Working together', 'cultural_fit_rating'], ['Overall', 'overall_rating']];
const ANSWERS = { hire: 'Would hire', maybe: 'Maybe', no_hire: 'Not this time' };

// What companies said about a freelancer's interviews
const FeedbackScreen = () => (
  <Screen>
    <QueryView query={useApi('/interview/my-feedback')} select={(data) => data.data}>
      {({ interviews, summary }) => (
        <>
          <StatGrid>
            <StatCard icon="star-outline" label="Average rating" value={summary.averageRating || '–'} />
            <StatCard icon="thumbs-up-outline" label="Would hire" value={summary.hireRecommendations} />
          </StatGrid>
          {interviews.length === 0 && <EmptyState icon="chatbox-outline" title="No feedback yet">It appears here after your first finished interview.</EmptyState>}
          <Grid>
            {interviews.map((item) => (
              <Item key={item.interview_id} title={item.request_title} subtitle={`${item.company_name}, ${formatDate(item.scheduled_date)}`} badge={item.feedback_id && <StatusBadge status={item.recommendation} label={ANSWERS[item.recommendation]} />}>
                {item.feedback_id ? (
                  <Details
                    items={[
                      ...RATINGS.map(([label, key]) => [label, item[key] && <Rating key={key} value={item[key]} label={label} />]),
                      ['Went well', item.strengths], ['Could be better', item.areas_for_improvement], ['Comments', item.detailed_feedback],
                    ]}
                  />
                ) : <Text tone="soft">The company has not sent feedback yet.</Text>}
              </Item>
            ))}
          </Grid>
        </>
      )}
    </QueryView>
  </Screen>
);

export default FeedbackScreen;
