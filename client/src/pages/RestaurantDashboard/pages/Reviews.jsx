import React, { useEffect, useState } from "react";
import { useToast } from "@chakra-ui/react";
import { MdStar, MdStarHalf, MdStarBorder } from "react-icons/md";
import { PageHeader, EmptyState } from "../components.jsx";
import * as api from "../api.js";

const StarDisplay = ({ rating }) => {
  const filled = Math.floor(rating || 0);
  const half = (rating || 0) - filled >= 0.5;
  return (
    <div className="flex items-center gap-0.5 text-yellow-400">
      {Array.from({ length: 5 }).map((_, i) => {
        if (i < filled) return <MdStar key={i} size={14} />;
        if (i === filled && half) return <MdStarHalf key={i} size={14} />;
        return <MdStarBorder key={i} size={14} />;
      })}
    </div>
  );
};

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const LIMIT = 10;
  const toast = useToast();

  useEffect(() => {
    setLoading(true);
    api
      .fetchReviews(page, LIMIT)
      .then((data) => {
        setReviews(data.reviews || []);
        setTotal(data.total || 0);
      })
      .catch((e) =>
        toast({ title: e.message, status: "error", duration: 3000, isClosable: true })
      )
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <PageHeader title="Reviews" subtitle={`${total} total reviews`} />

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-5 h-28 animate-pulse border border-gray-100" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="bg-white rounded-2xl p-8">
          <EmptyState
            icon={MdStar}
            title="No reviews yet"
            description="Reviews from customers will appear here."
          />
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const customer = review.customerId?.userId;
            const overall = review.restaurantRating?.overall;
            const food = review.restaurantRating?.food;
            return (
              <div
                key={review._id}
                className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-orange-400 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                      {customer?.name?.charAt(0)?.toUpperCase() || "?"}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        {customer?.name || "Anonymous"}
                      </p>
                      <p className="text-xs text-gray-400">
                        {new Date(review.createdAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                  {overall && (
                    <div className="flex flex-col items-end gap-0.5">
                      <StarDisplay rating={overall} />
                      <span className="text-xs text-gray-500">
                        {overall.toFixed(1)} / 5
                      </span>
                    </div>
                  )}
                </div>
                {review.comment && (
                  <p className="text-sm text-gray-700 leading-relaxed mb-3">
                    "{review.comment}"
                  </p>
                )}
                {food && (
                  <div className="flex gap-4 text-xs text-gray-500">
                    <span>
                      Food: <span className="font-semibold">{food}/5</span>
                    </span>
                    {review.restaurantRating?.packaging && (
                      <span>
                        Packaging:{" "}
                        <span className="font-semibold">
                          {review.restaurantRating.packaging}/5
                        </span>
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {total > LIMIT && (
        <div className="flex justify-center gap-2 mt-6">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 rounded-xl border text-sm disabled:opacity-40 hover:bg-gray-100 transition"
          >
            ← Prev
          </button>
          <span className="px-4 py-2 text-sm text-gray-600">
            Page {page} of {Math.ceil(total / LIMIT)}
          </span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page >= Math.ceil(total / LIMIT)}
            className="px-4 py-2 rounded-xl border text-sm disabled:opacity-40 hover:bg-gray-100 transition"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
};

export default Reviews;
